package org.mb.voiceservice.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.voiceservice.io.agora.media.RtcTokenBuilder2;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Base64;

@Service
@RequiredArgsConstructor
@Slf4j
public class VoiceService {

    @Value("${agora.appID}")
    private String appID;

    @Value("${agora.appCERT}")
    private String appCertificate;

    @Value("${agora.restfulAuth}")
    private String authHeader;

    private final static int tokenExpirationInSeconds = 3600;
    private final static int privilegeExpirationInSeconds = 3600;

    public String generateVoiceToken(String channelID, String userID){
        RtcTokenBuilder2 token = new RtcTokenBuilder2();
        return token.buildTokenWithUserAccount(
                appID,
                appCertificate,
                channelID,
                userID,
                RtcTokenBuilder2.Role.ROLE_SUBSCRIBER,
                tokenExpirationInSeconds,
                privilegeExpirationInSeconds
        );
    }


    private final RestTemplate restTemplate;


    public Object getChannelUsers(String channelName) {
        String url = "https://api.agora.io/dev/v1/channel/user/"+appID+"/"+channelName;

        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Basic " + authHeader);
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<String> entity = new HttpEntity<>(headers);

        ResponseEntity<Object> response = restTemplate.exchange(
                url,
                HttpMethod.GET,
                entity,
                Object.class
        );

        log.info("Response: {}", response.getBody());

        return response.getBody();
    }

}
