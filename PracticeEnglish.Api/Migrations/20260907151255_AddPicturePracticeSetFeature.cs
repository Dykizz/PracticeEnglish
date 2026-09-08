using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PracticeEnglish.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddPicturePracticeSetFeature : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "PicturePracticeSets",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    TopicId = table.Column<Guid>(type: "uuid", nullable: true),
                    Title = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    TotalQuestions = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PicturePracticeSets", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PicturePracticeSets_Topics_TopicId",
                        column: x => x.TopicId,
                        principalTable: "Topics",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "PictureSentences",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    PracticeSetId = table.Column<Guid>(type: "uuid", nullable: false),
                    OrderIndex = table.Column<int>(type: "integer", nullable: false),
                    ImageUrl = table.Column<string>(type: "text", nullable: false),
                    ContextDescription = table.Column<string>(type: "text", nullable: false),
                    FirstWord = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    SecondWord = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    SampleAnswers = table.Column<List<string>>(type: "text[]", nullable: false),
                    Explanation = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PictureSentences", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PictureSentences_PicturePracticeSets_PracticeSetId",
                        column: x => x.PracticeSetId,
                        principalTable: "PicturePracticeSets",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "UserPictureSetProgresses",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    PracticeSetId = table.Column<Guid>(type: "uuid", nullable: false),
                    IsCompleted = table.Column<bool>(type: "boolean", nullable: false),
                    LastCompletedIndex = table.Column<int>(type: "integer", nullable: false),
                    LastPracticedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserPictureSetProgresses", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserPictureSetProgresses_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_UserPictureSetProgresses_PicturePracticeSets_PracticeSetId",
                        column: x => x.PracticeSetId,
                        principalTable: "PicturePracticeSets",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_PicturePracticeSets_TopicId",
                table: "PicturePracticeSets",
                column: "TopicId");

            migrationBuilder.CreateIndex(
                name: "IX_PictureSentences_PracticeSetId_OrderIndex",
                table: "PictureSentences",
                columns: new[] { "PracticeSetId", "OrderIndex" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_UserPictureSetProgresses_PracticeSetId",
                table: "UserPictureSetProgresses",
                column: "PracticeSetId");

            migrationBuilder.CreateIndex(
                name: "IX_UserPictureSetProgresses_UserId_PracticeSetId",
                table: "UserPictureSetProgresses",
                columns: new[] { "UserId", "PracticeSetId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "PictureSentences");

            migrationBuilder.DropTable(
                name: "UserPictureSetProgresses");

            migrationBuilder.DropTable(
                name: "PicturePracticeSets");
        }
    }
}
