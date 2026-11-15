using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PracticeEnglish.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddToeicDictationProgress : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "TotalDictationSentences",
                table: "ToeicExams",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.Sql("""
                UPDATE "ToeicExams" e
                SET "TotalDictationSentences" = COALESCE((
                    SELECT COUNT(*)
                    FROM "ToeicQuestionGroups" g,
                         jsonb_array_elements(COALESCE(g."TranscriptSentences", '[]'::jsonb)) AS s
                    WHERE g."ExamId" = e."Id"
                      AND g."PartNumber" <= 4
                      AND NULLIF(BTRIM(COALESCE(s->>'EnglishText', s->>'englishText', '')), '') IS NOT NULL
                ), 0);
                """);

            migrationBuilder.CreateTable(
                name: "UserToeicDictationProgresses",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    ExamId = table.Column<Guid>(type: "uuid", nullable: false),
                    CompletedSentenceIds = table.Column<List<string>>(type: "text[]", nullable: false),
                    CompletedCount = table.Column<int>(type: "integer", nullable: false),
                    LastPartNumber = table.Column<int>(type: "integer", nullable: true),
                    LastSentenceId = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                    LastPracticedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserToeicDictationProgresses", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserToeicDictationProgresses_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_UserToeicDictationProgresses_ToeicExams_ExamId",
                        column: x => x.ExamId,
                        principalTable: "ToeicExams",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_UserToeicDictationProgresses_ExamId",
                table: "UserToeicDictationProgresses",
                column: "ExamId");

            migrationBuilder.CreateIndex(
                name: "IX_UserToeicDictationProgresses_UserId_ExamId",
                table: "UserToeicDictationProgresses",
                columns: new[] { "UserId", "ExamId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "UserToeicDictationProgresses");

            migrationBuilder.DropColumn(
                name: "TotalDictationSentences",
                table: "ToeicExams");
        }
    }
}
