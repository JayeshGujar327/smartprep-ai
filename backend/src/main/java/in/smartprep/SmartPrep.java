package in.smartprep;

import in.smartprep.service.Store;
import jakarta.servlet.http.*;
import java.time.*;
import java.util.*;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.web.embedded.tomcat.TomcatServletWebServerFactory;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.config.annotation.*;

@SpringBootApplication
public class SmartPrep implements WebMvcConfigurer {
  @org.springframework.beans.factory.annotation.Autowired
  org.springframework.beans.factory.ObjectProvider<Store> stores;

  public static void main(String[] args) {
    SpringApplication.run(SmartPrep.class, args);
  }

  @Bean
  WebServerFactoryCustomizer<TomcatServletWebServerFactory> paths() {
    return factory ->
        factory.addConnectorCustomizers(c -> c.setEncodedSolidusHandling("passthrough"));
  }

  public void addViewControllers(ViewControllerRegistry reg) {
    for (String path :
        "login register calculator about dashboard pyq-analyzer ai-notes ai-chat mock-tests subjects syllabus syllabus-explorer profile settings billing subscription"
            .split(" ")) reg.addViewController("/" + path).setViewName("forward:/index.html");
  }

  public void addCorsMappings(CorsRegistry reg) {
    reg.addMapping("/api/**")
        .allowedOrigins(System.getenv().getOrDefault("FRONTEND_ORIGIN", "http://localhost:5173"),
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:4173",
            "http://127.0.0.1:4173")
        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS");
  }

  public void addInterceptors(InterceptorRegistry reg) {
    reg.addInterceptor(
            new org.springframework.web.servlet.HandlerInterceptor() {
              final Map<String, long[]> limits = new HashMap<>();

              public synchronized boolean preHandle(
                  HttpServletRequest q, HttpServletResponse r, Object h) {
                if (q.getMethod().equals("OPTIONS")) return true;
                String path = q.getRequestURI();
                String type =
                    path.startsWith("/api/auth/")
                        ? "AUTH"
                        : path.startsWith("/api/ai-") && !path.endsWith("/telemetry")
                                || path.endsWith("/generate")
                            ? "AI"
                            : path.equals("/api/mock-tests") ? "MOCK" : "GENERAL";
                long now = Instant.now().getEpochSecond();
                limits.values().removeIf(a -> a[0] <= now);
                for (String k : type.equals("GENERAL") ? List.of(type) : List.of("GENERAL", type)) {
                  int max =
                      Integer.parseInt(
                          System.getenv()
                              .getOrDefault(
                                  "RATE_LIMIT_" + k + "_MAX",
                                  k.equals("AUTH")
                                      ? "10"
                                      : k.equals("AI") ? "60" : k.equals("MOCK") ? "30" : "200"));
                  int sec =
                      Integer.parseInt(
                          System.getenv()
                              .getOrDefault(
                                  "RATE_LIMIT_" + k + "_WINDOW", k.equals("AUTH") ? "900" : "60"));
                  long[] a =
                      limits.computeIfAbsent(k + q.getRemoteAddr(), x -> new long[] {now + sec, 0});
                  long count = ++a[1];
                  var redis = stores.getObject().redis();
                  if (redis != null)
                    try {
                      String key = "smartprep:spring:rate:" + k + ":" + q.getRemoteAddr();
                      count =
                          (Long)
                              redis.eval(
                                  "local n=redis.call('INCR',KEYS[1]); if n==1 then"
                                      + " redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n",
                                  List.of(key),
                                  List.of("" + sec));
                      a[1] = count;
                    } catch (Exception ignored) {
                    }
                  r.setHeader("X-RateLimit-Limit", "" + max);
                  r.setHeader("X-RateLimit-Remaining", "" + Math.max(0, max - count));
                  r.setHeader("X-RateLimit-Reset", "" + a[0]);
                  if (a[1] > max) {
                    r.setHeader("Retry-After", "" + (a[0] - now));
                    throw new Failure(429, "Too many requests. Please retry later.");
                  }
                }
                return true;
              }
            })
        .addPathPatterns("/api/**");
  }
}
