using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PracticeEnglish.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddPicturePracticeSubmission : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "PicturePracticeSets",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "PicturePracticeSubmissions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    PracticeSetId = table.Column<Guid>(type: "uuid", nullable: false),
                    Score = table.Column<int>(type: "integer", nullable: false),
                    TotalQuestions = table.Column<int>(type: "integer", nullable: false),
                    CompletedQuestions = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Answers = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PicturePracticeSubmissions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PicturePracticeSubmissions_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_PicturePracticeSubmissions_PicturePracticeSets_PracticeSetId",
                        column: x => x.PracticeSetId,
                        principalTable: "PicturePracticeSets",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_PicturePracticeSets_DeletedAt",
                table: "PicturePracticeSets",
                column: "DeletedAt");

            migrationBuilder.CreateIndex(
                name: "IX_PicturePracticeSubmissions_PracticeSetId",
                table: "PicturePracticeSubmissions",
                column: "PracticeSetId");

            migrationBuilder.CreateIndex(
                name: "IX_PicturePracticeSubmissions_UserId_CreatedAt",
                table: "PicturePracticeSubmissions",
                columns: new[] { "UserId", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_PicturePracticeSubmissions_UserId_PracticeSetId",
                table: "PicturePracticeSubmissions",
                columns: new[] { "UserId", "PracticeSetId" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "PicturePracticeSubmissions");

            migrationBuilder.DropIndex(
                name: "IX_PicturePracticeSets_DeletedAt",
                table: "PicturePracticeSets");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "PicturePracticeSets");
        }
    }
}
