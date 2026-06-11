from langchain_community.document_loaders import PyPDFLoader
from langchain_ollama import OllamaEmbeddings
from langchain_milvus import Milvus
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pymilvus import *
import asyncio
import json
import os
import datetime
from pymilvus import *
from openai import OpenAI

import websocket

# 配置阿里云DashScope API密钥
# 从环境变量读取 API Key（需在 .env 文件中配置 DASHSCOPE_API_KEY）
DASHSCOPE_API_KEY = os.getenv("DASHSCOPE_API_KEY", "")
os.environ["DASHSCOPE_API_KEY"] = DASHSCOPE_API_KEY


def pdf_toembeddings2():
    """建表函数：创建Milvus知识库集合（knowledges），用于存储PDF向量化后的数据"""
    # 连接到Milvus的manage_data数据库（地址从环境变量读取）
    MILVUS_HOST = os.getenv("MILVUS_HOST", "127.0.0.1")
    MILVUS_PORT = os.getenv("MILVUS_PORT", "19530")
    connections.connect(alias="manage_data", db_name="manage_data", host=MILVUS_HOST, port=MILVUS_PORT)

    collection_name = "knowledges"

    # 定义集合的字段结构
    fields = [
        FieldSchema(name="id", dtype=DataType.VARCHAR, max_length=50, is_primary=True),  # 主键ID
        FieldSchema(name="embedding", dtype=DataType.FLOAT_VECTOR, dim=1024),  # 向量字段，维度1024
        FieldSchema(name="content", dtype=DataType.VARCHAR, max_length=65535),  # 文本内容
        FieldSchema(name="metadata", dtype=DataType.JSON),  # JSON格式的元数据

    ]

    schema = CollectionSchema(fields, description="水果管理专业知识")
    collection = Collection(name=collection_name, schema=schema, using="manage_data")

# pdf_toembeddings2()


# PDF文件向量化进milvus
def pdf_to_embeddings(pdf_path: str,):
    """
    处理PDF文件并向量化存储到Milvus
    
    Args:
        pdf_path: PDF文件路径
        uid: 用户ID
        collection_name: Milvus集合名称
    """
    try:
        # 1. 加载PDF为Document对象
        loader = PyPDFLoader(pdf_path)
        documents = loader.load()
        print(f"PDF加载完成，共{len(documents)}页")
        
        # 2. 文本分割：将长文档切分为适合embedding的短块
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,  # 块大小
            chunk_overlap=200,  # 块重叠: 相邻块之间重叠的字符数，保持上下文连贯
            add_start_index=True,  # 加起始索引
            separators=['\n','。',';','!','?',',',':',' ','']
        )
        splits = text_splitter.split_documents(documents)
        print(f"切成：{len(splits)}块")


        # 初始化OpenAI兼容客户端，用于调用DashScope的embedding接口
        client = OpenAI(
            api_key=os.getenv("DASHSCOPE_API_KEY"),
            base_url="https://dashscope.aliyuncs.com/compatible-mode/v1"
        )

        # Milvus 连接（地址从环境变量读取）
        MILVUS_HOST = os.getenv("MILVUS_HOST", "127.0.0.1")
        MILVUS_PORT = os.getenv("MILVUS_PORT", "19530")
        connections.connect(db_name="manage_data", host=MILVUS_HOST, port=MILVUS_PORT)
        collection = Collection("knowledges")
        collection.load()

        # 批量处理所有分块：生成向量并收集数据
        ids = []
        vectors = []
        contents = []
        metadatas = []
        
        for i, split in enumerate(splits):
            # 生成唯一ID
            doc_id = f"doc_{i}_{datetime.datetime.now().timestamp()}"
            
            # 获取向量（调用text-embedding-v4模型）
            vector = client.embeddings.create(
                model="text-embedding-v4",
                input=[split.page_content],
                dimensions=1024
            ).data[0].embedding
            
            ids.append(doc_id)
            vectors.append(vector)
            contents.append(split.page_content)
            metadatas.append({"title": "重庆奉节脐橙果皮中果胶的脱色及沉淀方法研究"})
        
        # 批量插入数据到Milvus
        data = [ids, vectors, contents, metadatas]
        collection.insert(data)
        collection.flush()
        print(f"成功插入{len(ids)}条数据")
    except Exception as e:
        print(f"PDF处理失败: {e}")
        raise

# pdf_to_embeddings("D:\参考文献\重庆奉节脐橙果皮中果胶的脱色及沉淀方法研究_王云帆.pdf")

# pdf_to_embeddings("D:\\参考文献\\不同种植年限对土壤性状及脐橙果实品质的影响_官雪芳.pdf", "knowledge_data")

# 知识向量化进milvus（保留原有文本处理函数）
def data_to_embeddings(text:str, uid:int, collection_name: str = "knowledge_data"):
    """文本知识向量化：将文本内容分割后，使用Ollama本地模型生成向量，存入Milvus"""
    try:
        # 使用Ollama提供的本地embedding模型
        embeddings = OllamaEmbeddings(
            model="embeddinggemma:300m"
        )

        # Milvus URI 从环境变量读取
        MILVUS_HOST = os.getenv("MILVUS_HOST", "127.0.0.1")
        MILVUS_PORT = os.getenv("MILVUS_PORT", "19530")
        URI = f"http://{MILVUS_HOST}:{MILVUS_PORT}"

        # 使用langchain_milvus封装，简化操作
        vector_store = Milvus(
            embedding_function=embeddings,
            collection_name="knowledge_data",
            connection_args={"uri": URI, "db_name": "default"},

            auto_id=True,
            primary_field="doc_id",
            text_field="content",
            vector_field="embedding",
            metadata_field="metadata",
        )

        # 文本分割
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,  # 块大小
            chunk_overlap=200,  # 块重叠: 相邻块之间重叠的字符数，保持上下文连贯
            add_start_index=True,  # 加起始索引
            separators=['\n','。',';','!','?',',',':',' ','']
        )

        all_splits = text_splitter.split_text(text)
        print(f"切成：{len(all_splits)}块")
        
        # 为每个分块添加元数据
        metadatas = [{"uid": uid, "keyword": "厂长"} for _ in all_splits]

        vector_store.add_texts(texts=all_splits, metadatas=metadatas)
    except Exception as e:
        print(f"[text_to_embeddings] 文本向量化失败 (uid={uid}): {type(e).__name__}: {e}")
        raise
