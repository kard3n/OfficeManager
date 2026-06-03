package de.itestra.office_manager.service

import de.itestra.office_manager.model.User
import org.springframework.context.MessageSource
import org.springframework.stereotype.Service
import java.util.Locale
@Service
class TranslationService(
    private val messageSource: MessageSource,
    private val mattermostService: MattermostService
) {

    /**
     * Holt die Übersetzung basierend auf dem User-Objekt.
     * Nutzt vararg für die Argumente, das macht den Aufruf sehr sauber.
     */
    fun translate(key: String, user: User, vararg args: Any): String {
        var filledUser: User = user
        try {
            filledUser = mattermostService.checkMattermostUserInformation(user)
        } catch (e: Exception) {
            filledUser.mattermostLanguage = "en"
        }
        var languageCode = filledUser.mattermostLanguage
        if (languageCode.isBlank()){
            languageCode = "en"
        }
        return translate(key, languageCode, *args)
    }

    /**
     * Holt die Übersetzung basierend auf einem Sprach-Code String.
     */
    fun translate(key: String, languageCode: String?, vararg args: Any): String {
        val locale = if (!languageCode.isNullOrBlank()) {
            Locale.forLanguageTag(languageCode)
        } else {
            Locale.ENGLISH
        }
        return messageSource.getMessage(key, args, locale)
    }
}