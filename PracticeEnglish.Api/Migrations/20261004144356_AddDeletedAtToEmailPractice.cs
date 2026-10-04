using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PracticeEnglish.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddDeletedAtToEmailPractice : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "DeletedAt",
                table: "EmailPractices",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_EmailPractices_DeletedAt",
                table: "EmailPractices",
                column: "DeletedAt");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_EmailPractices_DeletedAt",
                table: "EmailPractices");

            migrationBuilder.DropColumn(
                name: "DeletedAt",
                table: "EmailPractices");
        }
    }
}
