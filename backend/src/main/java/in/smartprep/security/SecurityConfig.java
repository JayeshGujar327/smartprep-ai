package in.smartprep.security;

import in.smartprep.service.AccountsService;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.List;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityCustomizer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.firewall.StrictHttpFirewall;
import org.springframework.web.filter.OncePerRequestFilter;

@Configuration
public class SecurityConfig {
  @Bean
  SecurityFilterChain apiSecurity(HttpSecurity http, AccountsService accounts) throws Exception {
    return http.csrf(c -> c.disable())
        .cors(c -> {})
        .sessionManagement(c -> c.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .formLogin(c -> c.disable())
        .httpBasic(c -> c.disable())
        .exceptionHandling(
            c ->
                c.authenticationEntryPoint(
                        (req, res, e) -> error(res, 401, "Sign in again to continue"))
                    .accessDeniedHandler((req, res, e) -> error(res, 403, "Access denied")))
        .authorizeHttpRequests(
            c ->
                c.requestMatchers(HttpMethod.OPTIONS, "/**")
                    .permitAll()
                    .requestMatchers(
                        "/api/auth/**",
                        "/api/health",
                        "/api/billing/plans",
                        "/api/billing/webhook",
                        "/api/ai-chat/telemetry")
                    .permitAll()
                    .requestMatchers(
                        HttpMethod.GET,
                        "/api/papers/**",
                        "/api/papers",
                        "/api/predictions/**",
                        "/api/unit-analysis/**",
                        "/api/notes/**",
                        "/api/mock-tests")
                    .permitAll()
                    .requestMatchers(
                        HttpMethod.POST, "/api/papers/upload", "/api/papers/upload-pdf")
                    .permitAll()
                    .requestMatchers("/api/**")
                    .authenticated()
                    .anyRequest()
                    .permitAll())
        .addFilterBefore(
            new OncePerRequestFilter() {
              @Override
              protected void doFilterInternal(
                  HttpServletRequest req, HttpServletResponse res, FilterChain chain)
                  throws ServletException, IOException {
                if (req.getHeader("Authorization") != null
                    && req.getHeader("Authorization").startsWith("Bearer ")) {
                  var user = accounts.authenticate();
                  if (user != null)
                    SecurityContextHolder.getContext()
                        .setAuthentication(
                            new UsernamePasswordAuthenticationToken(
                                user.id(),
                                null,
                                List.of(
                                    new SimpleGrantedAuthority(
                                        "ROLE_"
                                            + user.role().toUpperCase(java.util.Locale.ROOT)))));
                }
                chain.doFilter(req, res);
              }
            },
            UsernamePasswordAuthenticationFilter.class)
        .build();
  }

  // The existing notes endpoint permits a topic such as TCP%2FIP.
  @Bean
  WebSecurityCustomizer firewall() {
    var normal = new StrictHttpFirewall();
    var topic = new StrictHttpFirewall();
    topic.setAllowUrlEncodedSlash(true);
    topic.setAllowUrlEncodedPercent(true);
    var f =
        new org.springframework.security.web.firewall.HttpFirewall() {
          public org.springframework.security.web.firewall.FirewalledRequest getFirewalledRequest(
              HttpServletRequest request) {
            String uri = request.getRequestURI().toLowerCase(java.util.Locale.ROOT);
            // Only notes topics need encoded slashes, not general routes or double-encoded input.
            return (uri.startsWith("/api/ai-notes/")
                        && uri.contains("%2f")
                        && !uri.contains("%25")
                        && !uri.contains("%2e")
                        && !uri.contains("%5c")
                    ? topic
                    : normal)
                .getFirewalledRequest(request);
          }

          public HttpServletResponse getFirewalledResponse(HttpServletResponse response) {
            return normal.getFirewalledResponse(response);
          }
        };
    return web -> web.httpFirewall(f);
  }

  private static void error(HttpServletResponse res, int status, String message)
      throws IOException {
    res.setStatus(status);
    res.setContentType("application/json");
    res.getWriter().write("{\"success\":false,\"message\":\"" + message + "\"}");
  }
}
