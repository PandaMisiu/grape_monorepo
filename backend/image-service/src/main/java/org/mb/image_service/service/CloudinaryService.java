package org.mb.image_service.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

@Service
public class CloudinaryService {
    private final Cloudinary cloudinary;

    public CloudinaryService(
            @Value("${cloudinary.api_key}") String apiKey,
            @Value("${cloudinary.secret_key}") String secretKey,
            @Value("${cloudinary.cloud_name}") String cloudName
    ) {
        this.cloudinary = new Cloudinary(ObjectUtils.asMap(
                "cloud_name", cloudName,
                "api_key", apiKey,
                "api_secret", secretKey
        ));
    }

    public void uploadImage(MultipartFile file, Map params) throws IOException {
        Path tempFile = Files.createTempFile("upload-", ".jpg");
        file.transferTo(tempFile.toFile());

        try {
            Map uploadResult = cloudinary.uploader().upload(tempFile.toFile(), params);
            uploadResult.get("secure_url").toString();
        } finally {
            Files.deleteIfExists(tempFile);
        }
    }
}

