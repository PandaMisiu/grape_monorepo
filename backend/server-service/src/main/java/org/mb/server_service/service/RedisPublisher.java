package org.mb.server_service.service;


import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.ReactiveRedisTemplate;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

@Component
@RequiredArgsConstructor
public class RedisPublisher {

    private final ReactiveRedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;

    public Mono<Long> publish(String destination, Object message) {
        try {
            String jsonMessage = objectMapper.writeValueAsString(message);
            return redisTemplate.convertAndSend(destination, jsonMessage);
        } catch (JsonProcessingException e) {
            return Mono.error(e);
        }
    }
}
