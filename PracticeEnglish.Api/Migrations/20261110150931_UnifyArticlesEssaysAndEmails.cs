using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PracticeEnglish.Api.Migrations
{
    /// <inheritdoc />
    public partial class UnifyArticlesEssaysAndEmails : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ContextSentences");

            migrationBuilder.DropTable(
                name: "EmailPracticeSentences");

            migrationBuilder.DropTable(
                name: "EmailPracticeSubmissions");

            migrationBuilder.DropTable(
                name: "EssaySentences");

            migrationBuilder.DropTable(
                name: "EssaySubmissions");

            migrationBuilder.DropTable(
                name: "UserEmailPracticeProgresses");

            migrationBuilder.DropTable(
                name: "UserEssayProgresses");

            migrationBuilder.DropTable(
                name: "ContextArticles");

            migrationBuilder.DropTable(
                name: "EmailPractices");

            migrationBuilder.DropTable(
                name: "Essays");

            migrationBuilder.CreateTable(
                name: "Articles",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    TopicId = table.Column<Guid>(type: "uuid", nullable: false),
                    Type = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Level = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Slug = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    TitleEn = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    TitleVi = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: true),
                    PromptHtml = table.Column<string>(type: "text", nullable: true),
                    Summary = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    FullEnglishText = table.Column<string>(type: "text", nullable: false),
                    FullVietnameseText = table.Column<string>(type: "text", nullable: false),
                    WordCount = table.Column<int>(type: "integer", nullable: false),
                    ReadTimeMinutes = table.Column<int>(type: "integer", nullable: false),
                    TotalSentences = table.Column<int>(type: "integer", nullable: false),
                    TotalVocabularies = table.Column<int>(type: "integer", nullable: false),
                    AudioUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    IsPublished = table.Column<bool>(type: "boolean", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Articles", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Articles_Topics_TopicId",
                        column: x => x.TopicId,
                        principalTable: "Topics",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ArticleSentences",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ArticleId = table.Column<Guid>(type: "uuid", nullable: false),
                    ParagraphIndex = table.Column<int>(type: "integer", nullable: false),
                    OrderIndex = table.Column<int>(type: "integer", nullable: false),
                    EnglishText = table.Column<string>(type: "text", nullable: false),
                    VietnameseText = table.Column<string>(type: "text", nullable: false),
                    AudioUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    GrammarHints = table.Column<string>(type: "jsonb", nullable: true),
                    Vocabularies = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ArticleSentences", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ArticleSentences_Articles_ArticleId",
                        column: x => x.ArticleId,
                        principalTable: "Articles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ArticleSubmissions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    ArticleId = table.Column<Guid>(type: "uuid", nullable: false),
                    UserContent = table.Column<string>(type: "text", nullable: false),
                    Score = table.Column<int>(type: "integer", nullable: false),
                    FinalText = table.Column<string>(type: "text", nullable: false),
                    FinalTextVietnamese = table.Column<string>(type: "text", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Feedback = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ArticleSubmissions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ArticleSubmissions_Articles_ArticleId",
                        column: x => x.ArticleId,
                        principalTable: "Articles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ArticleSubmissions_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "UserArticleProgresses",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    ArticleId = table.Column<Guid>(type: "uuid", nullable: false),
                    IsCompleted = table.Column<bool>(type: "boolean", nullable: false),
                    LastCompletedSentenceIndex = table.Column<int>(type: "integer", nullable: false),
                    LastPracticedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserArticleProgresses", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserArticleProgresses_Articles_ArticleId",
                        column: x => x.ArticleId,
                        principalTable: "Articles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_UserArticleProgresses_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Articles_DeletedAt",
                table: "Articles",
                column: "DeletedAt");

            migrationBuilder.CreateIndex(
                name: "IX_Articles_Slug",
                table: "Articles",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Articles_TopicId_Type_Level",
                table: "Articles",
                columns: new[] { "TopicId", "Type", "Level" });

            migrationBuilder.CreateIndex(
                name: "IX_ArticleSentences_ArticleId_ParagraphIndex_OrderIndex",
                table: "ArticleSentences",
                columns: new[] { "ArticleId", "ParagraphIndex", "OrderIndex" });

            migrationBuilder.CreateIndex(
                name: "IX_ArticleSubmissions_ArticleId",
                table: "ArticleSubmissions",
                column: "ArticleId");

            migrationBuilder.CreateIndex(
                name: "IX_ArticleSubmissions_UserId_ArticleId",
                table: "ArticleSubmissions",
                columns: new[] { "UserId", "ArticleId" });

            migrationBuilder.CreateIndex(
                name: "IX_ArticleSubmissions_UserId_CreatedAt",
                table: "ArticleSubmissions",
                columns: new[] { "UserId", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_UserArticleProgresses_ArticleId",
                table: "UserArticleProgresses",
                column: "ArticleId");

            migrationBuilder.CreateIndex(
                name: "IX_UserArticleProgresses_UserId_ArticleId",
                table: "UserArticleProgresses",
                columns: new[] { "UserId", "ArticleId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ArticleSentences");

            migrationBuilder.DropTable(
                name: "ArticleSubmissions");

            migrationBuilder.DropTable(
                name: "UserArticleProgresses");

            migrationBuilder.DropTable(
                name: "Articles");

            migrationBuilder.CreateTable(
                name: "ContextArticles",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    TopicId = table.Column<Guid>(type: "uuid", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    IsPublished = table.Column<bool>(type: "boolean", nullable: false),
                    Level = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    ReadTimeMinutes = table.Column<int>(type: "integer", nullable: false),
                    Slug = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    Summary = table.Column<string>(type: "text", nullable: false),
                    TitleEn = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    TitleVi = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    VocabularyIds = table.Column<List<Guid>>(type: "uuid[]", nullable: false),
                    WordCount = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ContextArticles", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ContextArticles_Topics_TopicId",
                        column: x => x.TopicId,
                        principalTable: "Topics",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "EmailPractices",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Directions = table.Column<List<string>>(type: "text[]", nullable: false),
                    FullEnglishResponse = table.Column<string>(type: "text", nullable: false),
                    FullVietnameseResponse = table.Column<string>(type: "text", nullable: false),
                    IncomingEmail = table.Column<string>(type: "text", nullable: false),
                    Recipient = table.Column<string>(type: "text", nullable: false),
                    Sender = table.Column<string>(type: "text", nullable: false),
                    Subject = table.Column<string>(type: "text", nullable: false),
                    Title = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    TotalSentences = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EmailPractices", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Essays",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    TopicId = table.Column<Guid>(type: "uuid", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    EnglishPrompt = table.Column<string>(type: "text", nullable: false),
                    FullEnglishEssay = table.Column<string>(type: "text", nullable: false),
                    FullVietnameseEssay = table.Column<string>(type: "text", nullable: false),
                    Title = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    TotalSentences = table.Column<int>(type: "integer", nullable: false),
                    VietnamesePrompt = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Essays", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Essays_Topics_TopicId",
                        column: x => x.TopicId,
                        principalTable: "Topics",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ContextSentences",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ArticleId = table.Column<Guid>(type: "uuid", nullable: false),
                    AudioUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    EnglishText = table.Column<string>(type: "text", nullable: false),
                    OrderIndex = table.Column<int>(type: "integer", nullable: false),
                    ParagraphIndex = table.Column<int>(type: "integer", nullable: false),
                    VietnameseText = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ContextSentences", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ContextSentences_ContextArticles_ArticleId",
                        column: x => x.ArticleId,
                        principalTable: "ContextArticles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "EmailPracticeSentences",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    EmailPracticeId = table.Column<Guid>(type: "uuid", nullable: false),
                    AlternativeAnswers = table.Column<List<string>>(type: "text[]", nullable: false),
                    EnglishText = table.Column<string>(type: "text", nullable: false),
                    OrderIndex = table.Column<int>(type: "integer", nullable: false),
                    VietnameseText = table.Column<string>(type: "text", nullable: false),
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
                name: "EmailPracticeSubmissions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    EmailPracticeId = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    FinalText = table.Column<string>(type: "text", nullable: false),
                    FinalTextVietnamese = table.Column<string>(type: "text", nullable: true),
                    Score = table.Column<int>(type: "integer", nullable: false),
                    UserContent = table.Column<string>(type: "text", nullable: false),
                    Feedback = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EmailPracticeSubmissions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_EmailPracticeSubmissions_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_EmailPracticeSubmissions_EmailPractices_EmailPracticeId",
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
                    EmailPracticeId = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    IsCompleted = table.Column<bool>(type: "boolean", nullable: false),
                    LastCompletedSentenceIndex = table.Column<int>(type: "integer", nullable: false),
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

            migrationBuilder.CreateTable(
                name: "EssaySentences",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    EssayId = table.Column<Guid>(type: "uuid", nullable: false),
                    AlternativeAnswers = table.Column<List<string>>(type: "text[]", nullable: false),
                    EnglishText = table.Column<string>(type: "text", nullable: false),
                    OrderIndex = table.Column<int>(type: "integer", nullable: false),
                    VietnameseText = table.Column<string>(type: "text", nullable: false),
                    GrammarHints = table.Column<string>(type: "jsonb", nullable: true),
                    VocabularyHints = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EssaySentences", x => x.Id);
                    table.ForeignKey(
                        name: "FK_EssaySentences_Essays_EssayId",
                        column: x => x.EssayId,
                        principalTable: "Essays",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "EssaySubmissions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    EssayId = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    FinalText = table.Column<string>(type: "text", nullable: false),
                    FinalTextVietnamese = table.Column<string>(type: "text", nullable: true),
                    Score = table.Column<int>(type: "integer", nullable: false),
                    UserContent = table.Column<string>(type: "text", nullable: false),
                    Feedback = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EssaySubmissions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_EssaySubmissions_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_EssaySubmissions_Essays_EssayId",
                        column: x => x.EssayId,
                        principalTable: "Essays",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "UserEssayProgresses",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    EssayId = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    IsCompleted = table.Column<bool>(type: "boolean", nullable: false),
                    LastCompletedSentenceIndex = table.Column<int>(type: "integer", nullable: false),
                    LastPracticedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserEssayProgresses", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserEssayProgresses_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_UserEssayProgresses_Essays_EssayId",
                        column: x => x.EssayId,
                        principalTable: "Essays",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ContextArticles_DeletedAt",
                table: "ContextArticles",
                column: "DeletedAt");

            migrationBuilder.CreateIndex(
                name: "IX_ContextArticles_Slug",
                table: "ContextArticles",
                column: "Slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ContextArticles_TopicId_Level",
                table: "ContextArticles",
                columns: new[] { "TopicId", "Level" });

            migrationBuilder.CreateIndex(
                name: "IX_ContextSentences_ArticleId_ParagraphIndex_OrderIndex",
                table: "ContextSentences",
                columns: new[] { "ArticleId", "ParagraphIndex", "OrderIndex" });

            migrationBuilder.CreateIndex(
                name: "IX_EmailPractices_DeletedAt",
                table: "EmailPractices",
                column: "DeletedAt");

            migrationBuilder.CreateIndex(
                name: "IX_EmailPracticeSentences_EmailPracticeId_OrderIndex",
                table: "EmailPracticeSentences",
                columns: new[] { "EmailPracticeId", "OrderIndex" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_EmailPracticeSubmissions_EmailPracticeId",
                table: "EmailPracticeSubmissions",
                column: "EmailPracticeId");

            migrationBuilder.CreateIndex(
                name: "IX_EmailPracticeSubmissions_UserId_CreatedAt",
                table: "EmailPracticeSubmissions",
                columns: new[] { "UserId", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_EmailPracticeSubmissions_UserId_EmailPracticeId",
                table: "EmailPracticeSubmissions",
                columns: new[] { "UserId", "EmailPracticeId" });

            migrationBuilder.CreateIndex(
                name: "IX_Essays_DeletedAt",
                table: "Essays",
                column: "DeletedAt");

            migrationBuilder.CreateIndex(
                name: "IX_Essays_TopicId",
                table: "Essays",
                column: "TopicId");

            migrationBuilder.CreateIndex(
                name: "IX_EssaySentences_EssayId_OrderIndex",
                table: "EssaySentences",
                columns: new[] { "EssayId", "OrderIndex" });

            migrationBuilder.CreateIndex(
                name: "IX_EssaySubmissions_EssayId",
                table: "EssaySubmissions",
                column: "EssayId");

            migrationBuilder.CreateIndex(
                name: "IX_EssaySubmissions_UserId_CreatedAt",
                table: "EssaySubmissions",
                columns: new[] { "UserId", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_EssaySubmissions_UserId_EssayId",
                table: "EssaySubmissions",
                columns: new[] { "UserId", "EssayId" });

            migrationBuilder.CreateIndex(
                name: "IX_UserEmailPracticeProgresses_EmailPracticeId",
                table: "UserEmailPracticeProgresses",
                column: "EmailPracticeId");

            migrationBuilder.CreateIndex(
                name: "IX_UserEmailPracticeProgresses_UserId_EmailPracticeId",
                table: "UserEmailPracticeProgresses",
                columns: new[] { "UserId", "EmailPracticeId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_UserEssayProgresses_EssayId",
                table: "UserEssayProgresses",
                column: "EssayId");

            migrationBuilder.CreateIndex(
                name: "IX_UserEssayProgresses_UserId_EssayId",
                table: "UserEssayProgresses",
                columns: new[] { "UserId", "EssayId" },
                unique: true);
        }
    }
}
