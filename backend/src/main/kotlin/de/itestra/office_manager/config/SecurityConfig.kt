package de.itestra.office_manager.config

import de.itestra.office_manager.OfficeManagerConfiguration
import de.itestra.office_manager.mapper.UserMapper
import de.itestra.office_manager.service.MattermostService
import de.itestra.office_manager.service.UserService
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.config.Customizer
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
import org.springframework.security.config.http.SessionCreationPolicy
import org.springframework.security.core.GrantedAuthority
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService
import org.springframework.security.oauth2.client.web.AuthorizationRequestRepository
import org.springframework.security.oauth2.client.web.HttpSessionOAuth2AuthorizationRequestRepository
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser
import org.springframework.security.oauth2.core.oidc.user.OidcUser
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.authentication.SavedRequestAwareAuthenticationSuccessHandler
import org.springframework.web.cors.CorsConfiguration
import org.springframework.web.cors.CorsConfigurationSource
import org.springframework.web.cors.UrlBasedCorsConfigurationSource

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
class SecurityConfig(
    configuration: OfficeManagerConfiguration,
) {
    private val frontendOrigin = configuration.frontendUrl
    private val postLoginRedirect = "$frontendOrigin/"

    @Bean
    fun securityFilterChain(http: HttpSecurity, userService: UserService, userMapper: UserMapper,mattermostService: MattermostService): SecurityFilterChain {
        http
            .cors { }
            .csrf { csrf -> csrf.disable()
                // TODO: this must be disabled for Swagger to work. For production, uncomment and remove "csrf.disable()"
                /*
                 // CSRF-Token als Cookie für SPA verfügbar machen
                 csrf.csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                */
            }
            .authorizeHttpRequests { auth ->
                auth
                    .requestMatchers("/login","/public/**").permitAll()
                    .anyRequest().authenticated()
            }
//           .oauth2Login(Customizer.withDefaults())
            .oauth2Login { auth -> 
                auth.userInfoEndpoint{endpoints ->
                    endpoints.oidcUserService(oidcUserService(userService,userMapper, mattermostService))
                }
                .authorizationEndpoint { endpoints ->
                    endpoints.authorizationRequestRepository(authorizationRequestRepository())
                }
                .successHandler { request, response, authentication ->
                    val customRedirect = request.session?.getAttribute("POST_LOGIN_REDIRECT") as? String
                    request.session?.removeAttribute("POST_LOGIN_REDIRECT")

                    val handler = SavedRequestAwareAuthenticationSuccessHandler()
                    if (customRedirect != null) {
                        handler.setDefaultTargetUrl(customRedirect)
                        handler.setAlwaysUseDefaultTargetUrl(true)
                    } else {
                        handler.setDefaultTargetUrl(postLoginRedirect)
                    }
                    handler.onAuthenticationSuccess(request, response, authentication)
                }
            }
            .logout(Customizer.withDefaults())
            .logout { logout ->
                logout.logoutUrl("/logout")
                    .deleteCookies("JSESSIONID")
                    .invalidateHttpSession(true)
                    .logoutSuccessHandler { _, response, _ ->
                        response.status = HttpServletResponse.SC_OK
                        response.contentType = "application/json;charset=UTF-8"
                        response.writer.write("""{"message": "logged out"}""")
                    }
            }
            .sessionManagement { sessions ->
                sessions.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
            }
        return http.build()
    }

    @Bean
    fun corsConfigurationSource(): CorsConfigurationSource {
        val config = CorsConfiguration()
        config.allowedOrigins = listOf(frontendOrigin)
        config.allowedMethods = listOf("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH")
        config.allowedHeaders = listOf("Authorization", "Content-Type", "X-XSRF-TOKEN")
        config.allowCredentials = true

        val source = UrlBasedCorsConfigurationSource()
        source.registerCorsConfiguration("/**", config)
        return source
    }

    @Bean
    fun oidcUserService(userService: UserService, userMapper: UserMapper, mattermostService: MattermostService): OAuth2UserService<OidcUserRequest, OidcUser> {
        val delegate = OidcUserService()
        return OAuth2UserService { req ->
            val oidc = delegate.loadUser(req)
            val userOpt = userService.upsert(userMapper.toUpsert(oidc))
            val mappedAuthorities = mutableSetOf<GrantedAuthority>()
            if (userOpt.isSuccess) {
                val user = userOpt.getOrThrow()
                user.roles.forEach { role ->
                    mappedAuthorities.add(SimpleGrantedAuthority(role.name))
                }
            }
            mappedAuthorities.addAll(oidc.authorities)
            DefaultOidcUser(mappedAuthorities, oidc.idToken, oidc.userInfo, "sub")
        }
    }

    @Bean
    fun authorizationRequestRepository(): AuthorizationRequestRepository<OAuth2AuthorizationRequest> {
        return object : AuthorizationRequestRepository<OAuth2AuthorizationRequest> {
            val delegate = HttpSessionOAuth2AuthorizationRequestRepository()

            override fun loadAuthorizationRequest(request: HttpServletRequest): OAuth2AuthorizationRequest? {
                return delegate.loadAuthorizationRequest(request)
            }

            override fun saveAuthorizationRequest(authorizationRequest: OAuth2AuthorizationRequest?, request: HttpServletRequest, response: HttpServletResponse) {
                if (authorizationRequest != null) {
                    val redirectUri = request.getParameter("redirect_uri")
                    if (redirectUri != null) {
                        request.session.setAttribute("POST_LOGIN_REDIRECT", redirectUri)
                    }
                }
                delegate.saveAuthorizationRequest(authorizationRequest, request, response)
            }

            override fun removeAuthorizationRequest(request: HttpServletRequest, response: HttpServletResponse): OAuth2AuthorizationRequest? {
                return delegate.removeAuthorizationRequest(request, response)
            }
        }
    }
}