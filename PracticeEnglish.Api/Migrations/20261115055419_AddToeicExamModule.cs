using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PracticeEnglish.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddToeicExamModule : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ToeicExams",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Slug = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    Title = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    Description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
                    Source = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Year = table.Column<int>(type: "integer", nullable: false),
                    TotalQuestions = table.Column<int>(type: "integer", nullable: false),
                    DurationMinutes = table.Column<int>(type: "integer", nullable: false),
                    AudioUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    ParticipantsCount = table.Column<int>(type: "integer", nullable: false),
                    AvailableParts = table.Column<List<int>>(type: "integer[]", nullable: false),
                    IsPublished = table.Column<bool>(type: "boolean", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    DeletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ToeicExams", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ToeicExamSessions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    ExamId = table.Column<Guid>(type: "uuid", nullable: false),
                    Mode = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    SelectedParts = table.Column<List<int>>(type: "integer[]", nullable: false),
                    CurrentQuestionNumber = table.Column<int>(type: "integer", nullable: false),
                    RemainingTimeSeconds = table.Column<int>(type: "integer", nullable: false),
                    ElapsedTimeSeconds = table.Column<int>(type: "integer", nullable: false),
                    TotalDurationSeconds = table.Column<int>(type: "integer", nullable: false),
                    StartedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    LastActiveAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    IsSubmitted = table.Column<bool>(type: "boolean", nullable: false),
                    Answers = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ToeicExamSessions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ToeicExamSessions_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ToeicExamSessions_ToeicExams_ExamId",
                        column: x => x.ExamId,
                        principalTable: "ToeicExams",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ToeicExamSubmissions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    ExamId = table.Column<Guid>(type: "uuid", nullable: false),
                    Mode = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    SelectedParts = table.Column<List<int>>(type: "integer[]", nullable: false),
                    DurationSpentSeconds = table.Column<int>(type: "integer", nullable: false),
                    ListeningRaw = table.Column<int>(type: "integer", nullable: false),
                    ReadingRaw = table.Column<int>(type: "integer", nullable: false),
                    ListeningScaledScore = table.Column<int>(type: "integer", nullable: false),
                    ReadingScaledScore = table.Column<int>(type: "integer", nullable: false),
                    TotalScore = table.Column<int>(type: "integer", nullable: false),
                    CorrectCount = table.Column<int>(type: "integer", nullable: false),
                    TotalQuestions = table.Column<int>(type: "integer", nullable: false),
                    AccuracyPercentage = table.Column<double>(type: "double precision", nullable: false),
                    CefrLevel = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    ProficiencySummary = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    CompletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Answers = table.Column<string>(type: "jsonb", nullable: true),
                    PartPerformances = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ToeicExamSubmissions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ToeicExamSubmissions_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ToeicExamSubmissions_ToeicExams_ExamId",
                        column: x => x.ExamId,
                        principalTable: "ToeicExams",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ToeicQuestionDailyStats",
                columns: table => new
                {
                    ExamId = table.Column<Guid>(type: "uuid", nullable: false),
                    StatDate = table.Column<DateOnly>(type: "date", nullable: false),
                    Mode = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    QuestionNumber = table.Column<int>(type: "integer", nullable: false),
                    PartNumber = table.Column<int>(type: "integer", nullable: false),
                    AttemptsCount = table.Column<int>(type: "integer", nullable: false),
                    CorrectCount = table.Column<int>(type: "integer", nullable: false),
                    WrongCount = table.Column<int>(type: "integer", nullable: false),
                    SkipCount = table.Column<int>(type: "integer", nullable: false),
                    ChoiceACount = table.Column<int>(type: "integer", nullable: false),
                    ChoiceBCount = table.Column<int>(type: "integer", nullable: false),
                    ChoiceCCount = table.Column<int>(type: "integer", nullable: false),
                    ChoiceDCount = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ToeicQuestionDailyStats", x => new { x.ExamId, x.StatDate, x.Mode, x.QuestionNumber });
                    table.ForeignKey(
                        name: "FK_ToeicQuestionDailyStats_ToeicExams_ExamId",
                        column: x => x.ExamId,
                        principalTable: "ToeicExams",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ToeicQuestionGroups",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ExamId = table.Column<Guid>(type: "uuid", nullable: false),
                    GroupCode = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    PartNumber = table.Column<int>(type: "integer", nullable: false),
                    OrderIndex = table.Column<int>(type: "integer", nullable: false),
                    Title = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: true),
                    Instructions = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    AudioUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    ImageUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    ImageAlt = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: true),
                    PassageText = table.Column<string>(type: "text", nullable: true),
                    EvidenceRegions = table.Column<string>(type: "jsonb", nullable: true),
                    Passages = table.Column<string>(type: "jsonb", nullable: true),
                    TargetVocabularies = table.Column<string>(type: "jsonb", nullable: true),
                    TranscriptSentences = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ToeicQuestionGroups", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ToeicQuestionGroups_ToeicExams_ExamId",
                        column: x => x.ExamId,
                        principalTable: "ToeicExams",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ToeicQuestions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ExamId = table.Column<Guid>(type: "uuid", nullable: false),
                    GroupId = table.Column<Guid>(type: "uuid", nullable: false),
                    PartNumber = table.Column<int>(type: "integer", nullable: false),
                    QuestionNumber = table.Column<int>(type: "integer", nullable: false),
                    PromptEn = table.Column<string>(type: "text", nullable: false),
                    PromptVi = table.Column<string>(type: "text", nullable: true),
                    CorrectChoice = table.Column<string>(type: "character varying(5)", maxLength: 5, nullable: false),
                    EvidenceSentenceIds = table.Column<List<string>>(type: "text[]", nullable: false),
                    Explanation = table.Column<string>(type: "jsonb", nullable: false),
                    Options = table.Column<string>(type: "jsonb", nullable: true),
                    TargetVocabularies = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ToeicQuestions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ToeicQuestions_ToeicExams_ExamId",
                        column: x => x.ExamId,
                        principalTable: "ToeicExams",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ToeicQuestions_ToeicQuestionGroups_GroupId",
                        column: x => x.GroupId,
                        principalTable: "ToeicQuestionGroups",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ToeicExams_DeletedAt",
                table: "ToeicExams",
                column: "DeletedAt");

            migrationBuilder.CreateIndex(
                name: "IX_ToeicExams_Slug",
                table: "ToeicExams",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ToeicExams_Source_Year_IsPublished",
                table: "ToeicExams",
                columns: new[] { "Source", "Year", "IsPublished" });

            migrationBuilder.CreateIndex(
                name: "IX_ToeicExamSessions_ExamId_IsSubmitted_LastActiveAt",
                table: "ToeicExamSessions",
                columns: new[] { "ExamId", "IsSubmitted", "LastActiveAt" });

            migrationBuilder.CreateIndex(
                name: "IX_ToeicExamSessions_UserId_ExamId_Mode",
                table: "ToeicExamSessions",
                columns: new[] { "UserId", "ExamId", "Mode" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ToeicExamSubmissions_ExamId_CompletedAt_Mode",
                table: "ToeicExamSubmissions",
                columns: new[] { "ExamId", "CompletedAt", "Mode" },
                descending: new[] { false, true, false });

            migrationBuilder.CreateIndex(
                name: "IX_ToeicExamSubmissions_UserId_CompletedAt",
                table: "ToeicExamSubmissions",
                columns: new[] { "UserId", "CompletedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_ToeicExamSubmissions_UserId_ExamId",
                table: "ToeicExamSubmissions",
                columns: new[] { "UserId", "ExamId" });

            migrationBuilder.CreateIndex(
                name: "IX_ToeicQuestionDailyStats_ExamId_Mode_StatDate",
                table: "ToeicQuestionDailyStats",
                columns: new[] { "ExamId", "Mode", "StatDate" });

            migrationBuilder.CreateIndex(
                name: "IX_ToeicQuestionGroups_ExamId_GroupCode",
                table: "ToeicQuestionGroups",
                columns: new[] { "ExamId", "GroupCode" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ToeicQuestionGroups_ExamId_PartNumber_OrderIndex",
                table: "ToeicQuestionGroups",
                columns: new[] { "ExamId", "PartNumber", "OrderIndex" });

            migrationBuilder.CreateIndex(
                name: "IX_ToeicQuestions_ExamId_PartNumber_QuestionNumber",
                table: "ToeicQuestions",
                columns: new[] { "ExamId", "PartNumber", "QuestionNumber" });

            migrationBuilder.CreateIndex(
                name: "IX_ToeicQuestions_ExamId_QuestionNumber",
                table: "ToeicQuestions",
                columns: new[] { "ExamId", "QuestionNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ToeicQuestions_GroupId",
                table: "ToeicQuestions",
                column: "GroupId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ToeicExamSessions");

            migrationBuilder.DropTable(
                name: "ToeicExamSubmissions");

            migrationBuilder.DropTable(
                name: "ToeicQuestionDailyStats");

            migrationBuilder.DropTable(
                name: "ToeicQuestions");

            migrationBuilder.DropTable(
                name: "ToeicQuestionGroups");

            migrationBuilder.DropTable(
                name: "ToeicExams");
        }
    }
}
