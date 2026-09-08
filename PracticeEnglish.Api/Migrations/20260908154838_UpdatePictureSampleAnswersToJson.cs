using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PracticeEnglish.Api.Migrations
{
    /// <inheritdoc />
    public partial class UpdatePictureSampleAnswersToJson : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DELETE FROM \"PicturePracticeSets\";");
            migrationBuilder.Sql("ALTER TABLE \"PictureSentences\" ALTER COLUMN \"SampleAnswers\" DROP NOT NULL;");
            migrationBuilder.Sql("ALTER TABLE \"PictureSentences\" ALTER COLUMN \"SampleAnswers\" TYPE jsonb USING '[]'::jsonb;");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("ALTER TABLE \"PictureSentences\" ALTER COLUMN \"SampleAnswers\" TYPE text[] USING '{}'::text[];");
            migrationBuilder.Sql("ALTER TABLE \"PictureSentences\" ALTER COLUMN \"SampleAnswers\" SET NOT NULL;");
        }
    }
}
