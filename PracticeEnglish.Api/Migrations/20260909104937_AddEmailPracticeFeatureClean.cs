using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PracticeEnglish.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddEmailPracticeFeatureClean : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "EmailPractices",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Title = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    Sender = table.Column<string>(type: "text", nullable: false),
                    Recipient = table.Column<string>(type: "text", nullable: false),
                    Subject = table.Column<string>(type: "text", nullable: false),
                    IncomingEmail = table.Column<string>(type: "text", nullable: false),
                    Directions = table.Column<List<string>>(type: "text[]", nullable: false),
                    FullEnglishResponse = table.Column<string>(type: "text", nullable: false),
                    FullVietnameseResponse = table.Column<string>(type: "text", nullable: false),
                    TotalSentences = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EmailPractices", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "EmailPracticeSentences",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    EmailPracticeId = table.Column<Guid>(type: "uuid", nullable: false),
                    OrderIndex = table.Column<int>(type: "integer", nullable: false),
                    VietnameseText = table.Column<string>(type: "text", nullable: false),
                    EnglishText = table.Column<string>(type: "text", nullable: false),
                    AlternativeAnswers = table.Column<List<string>>(type: "text[]", nullable: false),
                    GrammarHints = table.Column<string>(type: "jsonb", nullable: true),
                    VocabularyHints = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EmailPracticeSentences", x => x.Id);
                    table.ForeignKey(
                        name: "FK_EmailPracticeSentences_EmailPractices_EmailPracticeId",
                        column: x => x.EmailPracticeId,
                        principalTable: "EmailPractices",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "UserEmailPracticeProgresses",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    EmailPracticeId = table.Column<Guid>(type: "uuid", nullable: false),
                    LastCompletedSentenceIndex = table.Column<int>(type: "integer", nullable: false),
                    IsCompleted = table.Column<bool>(type: "boolean", nullable: false),
                    LastPracticedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserEmailPracticeProgresses", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserEmailPracticeProgresses_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_UserEmailPracticeProgresses_EmailPractices_EmailPracticeId",
                        column: x => x.EmailPracticeId,
                        principalTable: "EmailPractices",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_EmailPracticeSentences_EmailPracticeId_OrderIndex",
                table: "EmailPracticeSentences",
                columns: new[] { "EmailPracticeId", "OrderIndex" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_UserEmailPracticeProgresses_EmailPracticeId",
                table: "UserEmailPracticeProgresses",
                column: "EmailPracticeId");

            migrationBuilder.CreateIndex(
                name: "IX_UserEmailPracticeProgresses_UserId_EmailPracticeId",
                table: "UserEmailPracticeProgresses",
                columns: new[] { "UserId", "EmailPracticeId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "EmailPracticeSentences");

            migrationBuilder.DropTable(
                name: "UserEmailPracticeProgresses");

            migrationBuilder.DropTable(
                name: "EmailPractices");
        }
    }
}
