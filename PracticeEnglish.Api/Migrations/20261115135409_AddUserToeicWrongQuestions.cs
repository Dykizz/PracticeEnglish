using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PracticeEnglish.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddUserToeicWrongQuestions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "UserToeicWrongQuestions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    ExamId = table.Column<Guid>(type: "uuid", nullable: false),
                    QuestionId = table.Column<Guid>(type: "uuid", nullable: false),
                    PartNumber = table.Column<int>(type: "integer", nullable: false),
                    QuestionNumber = table.Column<int>(type: "integer", nullable: false),
                    WrongCount = table.Column<int>(type: "integer", nullable: false),
                    LastSelectedChoice = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                    LastWrongAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserToeicWrongQuestions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserToeicWrongQuestions_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_UserToeicWrongQuestions_ToeicExams_ExamId",
                        column: x => x.ExamId,
                        principalTable: "ToeicExams",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_UserToeicWrongQuestions_ToeicQuestions_QuestionId",
                        column: x => x.QuestionId,
                        principalTable: "ToeicQuestions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_UserToeicWrongQuestions_ExamId",
                table: "UserToeicWrongQuestions",
                column: "ExamId");

            migrationBuilder.CreateIndex(
                name: "IX_UserToeicWrongQuestions_QuestionId",
                table: "UserToeicWrongQuestions",
                column: "QuestionId");

            migrationBuilder.CreateIndex(
                name: "IX_UserToeicWrongQuestions_UserId_PartNumber_LastWrongAt",
                table: "UserToeicWrongQuestions",
                columns: new[] { "UserId", "PartNumber", "LastWrongAt" });

            migrationBuilder.CreateIndex(
                name: "IX_UserToeicWrongQuestions_UserId_QuestionId",
                table: "UserToeicWrongQuestions",
                columns: new[] { "UserId", "QuestionId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "UserToeicWrongQuestions");
        }
    }
}
