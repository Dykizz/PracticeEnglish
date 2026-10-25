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
            "openai" => CreateOpenAiSettings(responseSchemaType, temperature),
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

    private OpenAIPromptExecutionSettings CreateOpenAiSettings(Type responseSchemaType, float temperature)
    {
        var model = config["AiSettings:OpenAI:Model"]?.ToLowerInvariant() ?? "gpt-6-luna";

        bool isFixedTemperatureModel = model.StartsWith("gpt-6")
            || model.Contains("luna")
            || model.Contains("sol")
            || model.Contains("astra");

        return new OpenAIPromptExecutionSettings
        {
            Temperature = isFixedTemperatureModel ? 1.0f : temperature,
            ResponseFormat = responseSchemaType,
            MaxTokens = 8192
        };
    }
}
