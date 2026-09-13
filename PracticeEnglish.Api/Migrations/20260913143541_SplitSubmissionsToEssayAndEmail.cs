using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PracticeEnglish.Api.Migrations
{
    /// <inheritdoc />
    public partial class SplitSubmissionsToEssayAndEmail : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "WritingSubmissions");

            migrationBuilder.CreateTable(
                name: "EmailPracticeSubmissions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    EmailPracticeId = table.Column<Guid>(type: "uuid", nullable: false),
                    UserContent = table.Column<string>(type: "text", nullable: false),
                    Score = table.Column<int>(type: "integer", nullable: false),
                    FinalText = table.Column<string>(type: "text", nullable: false),
                    FinalTextVietnamese = table.Column<string>(type: "text", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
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
                name: "EssaySubmissions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    EssayId = table.Column<Guid>(type: "uuid", nullable: false),
                    UserContent = table.Column<string>(type: "text", nullable: false),
                    Score = table.Column<int>(type: "integer", nullable: false),
                    FinalText = table.Column<string>(type: "text", nullable: false),
                    FinalTextVietnamese = table.Column<string>(type: "text", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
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
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "EmailPracticeSubmissions");

            migrationBuilder.DropTable(
                name: "EssaySubmissions");

            migrationBuilder.CreateTable(
                name: "WritingSubmissions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    FinalText = table.Column<string>(type: "text", nullable: false),
                    FinalTextVietnamese = table.Column<string>(type: "text", nullable: true),
                    IsAcceptable = table.Column<bool>(type: "boolean", nullable: false),
                    Score = table.Column<int>(type: "integer", nullable: false),
                    TargetId = table.Column<Guid>(type: "uuid", nullable: false),
                    Type = table.Column<int>(type: "integer", nullable: false),
                    UserContent = table.Column<string>(type: "text", nullable: false),
                    Feedback = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WritingSubmissions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_WritingSubmissions_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_WritingSubmissions_UserId_CreatedAt",
                table: "WritingSubmissions",
                columns: new[] { "UserId", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_WritingSubmissions_UserId_Type_TargetId",
                table: "WritingSubmissions",
                columns: new[] { "UserId", "Type", "TargetId" });
        }
    }
}
