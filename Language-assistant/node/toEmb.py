from langchain_ollama import OllamaEmbeddings
from langchain_milvus import Milvus
from langchain_text_splitters import RecursiveCharacterTextSplitter

def history_to_embeddings(text:str,uid:int):
    """历史对话向量化：将对话文本分割后，使用Ollama本地模型生成向量并存入Milvus历史数据集"""
    try:
        # 初始化Ollama embedding模型（此处模型名为空，需根据实际部署配置）
        embeddings = OllamaEmbeddings(
            model=""
        )

        # Milvus URI 从环境变量读取
        MILVUS_HOST = os.getenv("MILVUS_HOST", "127.0.0.1")
        MILVUS_PORT = os.getenv("MILVUS_PORT", "19530")
        URI = f"http://{MILVUS_HOST}:{MILVUS_PORT}"

        # 使用langchain_milvus封装连接向量数据库
        vector_store = Milvus(
            embedding_function=embeddings,
            collection_name="history_data",
            connection_args={"uri": URI, "db_name": "default"},

            auto_id=True,
            primary_field="doc_id",
            text_field="content",
            vector_field="embedding",
            metadata_field="metadata",
        )

        # 递归字符分割：将长文本切分为适合embedding的短块
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,  # 块大小
            chunk_overlap=200,  # 块重叠: 相邻块之间重叠的字符数，保持上下文连贯
            add_start_index=True  # 加起始索引
        )

        all_splits = text_splitter.split_text(text)
        print(f"切成：{len(all_splits)}块")

        # 将文本块及其对应的uid元数据存入向量数据库
        vector_store.add_texts(texts=all_splits, metadatas=[{"uid": uid}])
    except Exception as e:
        print(f"[history_to_embeddings] 历史对话向量化失败 (uid={uid}): {type(e).__name__}: {e}")
        raise

history_to_embeddings("你好",1)

# 知识向量化进milvus
def data_to_embeddings(text:str,uid:int):
    """知识向量化：将文本知识分割后，使用Ollama本地模型生成向量并存入Milvus旅游知识库"""
    try:
        embeddings = OllamaEmbeddings(
            model="embeddinggemma:300m"
        )

        # Milvus URI 从环境变量读取
        MILVUS_HOST = os.getenv("MILVUS_HOST", "127.0.0.1")
        MILVUS_PORT = os.getenv("MILVUS_PORT", "19530")
        URI = f"http://{MILVUS_HOST}:{MILVUS_PORT}"

        vector_store = Milvus(
            embedding_function=embeddings,
            collection_name="tourism_vector",
            connection_args={"uri": URI, "db_name": "default"},

            auto_id=True,
            primary_field="doc_id",
            text_field="content",
            vector_field="embedding",
            metadata_field="metadata",
        )

        # 文本分割，针对中文内容使用合适的隔符
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,  # 块大小
            chunk_overlap=200,  # 块重叠: 相邻块之间重叠的字符数，保持上下文连贯
            add_start_index=True,  # 加起始索引
            separators=['\n','。',';','!','?',',',':',' ','']

        )

        all_splits = text_splitter.split_text(text)
        print(f"切成：{len(all_splits)}块")

        vector_store.add_texts(texts=all_splits, metadatas=[{"keyword": "厂长"}])
    except Exception as e:
        print(f"[data_to_embeddings] 知识向量化失败 (uid={uid}): {type(e).__name__}: {e}")
        raise