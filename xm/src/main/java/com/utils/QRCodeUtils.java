package com.utils;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.MultiFormatWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

/**
 * 二维码生成工具类
 */
public class QRCodeUtils {

    private static final String CHARSET = "UTF-8";
    private static final String FORMAT_NAME = "JPG";
    // 二维码尺寸
    private static final int QRCODE_SIZE = 300;
    //  LOGO宽度
    private static final int WIDTH = 60;
    //  LOGO高度
    private static final int HEIGHT = 60;

    /**
     * 生成二维码
     * @param content 二维码内容
     * @param width 宽度
     * @param height 高度
     * @return 二维码图片
     * @throws Exception 异常
     */
    private static BufferedImage createImage(String content, int width, int height) throws Exception {
        Map<EncodeHintType, Object> hints = new HashMap<>();
        hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.H);
        hints.put(EncodeHintType.CHARACTER_SET, CHARSET);
        hints.put(EncodeHintType.MARGIN, 1);
        BitMatrix bitMatrix = new MultiFormatWriter().encode(content, BarcodeFormat.QR_CODE, width, height, hints);
        int[] pixels = new int[width * height];
        for (int y = 0; y < height; y++) {
            for (int x = 0; x < width; x++) {
                if (bitMatrix.get(x, y)) {
                    pixels[y * width + x] = 0xFF000000;
                } else {
                    pixels[y * width + x] = 0xFFFFFFFF;
                }
            }
        }
        BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        image.setRGB(0, 0, width, height, pixels, 0, width);
        return image;
    }

    /**
     * 生成Base64格式的二维码
     * @param content 二维码内容
     * @param width 宽度
     * @param height 高度
     * @return Base64编码的二维码
     * @throws Exception 异常
     */
    public static String generateBase64(String content, int width, int height) throws Exception {
        BufferedImage image = createImage(content, width, height);
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        ImageIO.write(image, FORMAT_NAME, outputStream);
        byte[] bytes = outputStream.toByteArray();
        return Base64.getEncoder().encodeToString(bytes);
    }

    /**
     * 生成默认尺寸的二维码
     * @param content 二维码内容
     * @return Base64编码的二维码
     * @throws Exception 异常
     */
    public static String generateBase64(String content) throws Exception {
        return generateBase64(content, QRCODE_SIZE, QRCODE_SIZE);
    }

    /**
     * 添加Logo到二维码
     * @param source 二维码图片
     * @param logoPath Logo路径
     * @param needCompress 是否压缩
     * @return 带Logo的二维码
     * @throws Exception 异常
     */
    private static BufferedImage insertImage(BufferedImage source, String logoPath, boolean needCompress) throws Exception {
        return source;
    }
}