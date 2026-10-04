using Microsoft.Extensions.Configuration;
using Microsoft.SemanticKernel;
using Microsoft.SemanticKernel.Connectors.Google;
using Microsoft.SemanticKernel.Connectors.OpenAI;
using PracticeEnglish.Api.Interfaces;

namespace PracticeEnglish.Api.Services;

public class AiExecutionSettingsFactory(IConfiguration config) : IAiExecutionSettingsFactory
{
    public PromptExecutionSettings CreateSettings(Type responseSchemaType, float temperature = 0.2f)
    {
        var activeProvider = config["AiSettings:ActiveProvider"]?.ToLowerInvariant() ?? "gemini";

        return activeProvider switch
        {
            "openai" => new OpenAIPromptExecutionSettings
            {
                Temperature = temperature,
                ResponseFormat = responseSchemaType,
                MaxTokens = 8192
            },
            "gemini" => new GeminiPromptExecutionSettings
            {
                Temperature = temperature,
                ResponseMimeType = "application/json",
                ResponseSchema = responseSchemaType,
                MaxTokens = 8192
            },
            _ => new PromptExecutionSettings
            {
                ExtensionData = new Dictionary<string, object>
                {
                    { "temperature", temperature },
                    { "response_format", responseSchemaType }
                }
            }
        };
    }
}
