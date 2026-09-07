using Microsoft.SemanticKernel;

namespace PracticeEnglish.Api.Interfaces;

public interface IAiExecutionSettingsFactory
{
    PromptExecutionSettings CreateSettings(Type responseSchemaType, float temperature = 0.2f);
}
