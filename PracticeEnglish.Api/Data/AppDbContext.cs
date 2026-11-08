using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Data;

public class AppDbContext : IdentityDbContext<AppUser>
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Topic> Topics => Set<Topic>();
    public DbSet<Essay> Essays => Set<Essay>();
    public DbSet<EssaySentence> EssaySentences => Set<EssaySentence>();
    public DbSet<UserEssayProgress> UserEssayProgresses => Set<UserEssayProgress>();
    public DbSet<PicturePracticeSet> PicturePracticeSets => Set<PicturePracticeSet>();
    public DbSet<PictureSentence> PictureSentences => Set<PictureSentence>();
    public DbSet<UserPictureSetProgress> UserPictureSetProgresses => Set<UserPictureSetProgress>();
    public DbSet<EmailPractice> EmailPractices => Set<EmailPractice>();
    public DbSet<EmailPracticeSentence> EmailPracticeSentences => Set<EmailPracticeSentence>();
    public DbSet<UserEmailPracticeProgress> UserEmailPracticeProgresses => Set<UserEmailPracticeProgress>();
    public DbSet<EssaySubmission> EssaySubmissions => Set<EssaySubmission>();
    public DbSet<EmailPracticeSubmission> EmailPracticeSubmissions => Set<EmailPracticeSubmission>();
    public DbSet<PicturePracticeSubmission> PicturePracticeSubmissions => Set<PicturePracticeSubmission>();
    public DbSet<SpeakingPractice> SpeakingPractices => Set<SpeakingPractice>();
    public DbSet<ContextArticle> ContextArticles => Set<ContextArticle>();
    public DbSet<ContextSentence> ContextSentences => Set<ContextSentence>();
    public DbSet<Vocabulary> Vocabularies => Set<Vocabulary>();
    public DbSet<Deck> Decks => Set<Deck>();
    public DbSet<DeckVocabulary> DeckVocabularies => Set<DeckVocabulary>();
    public DbSet<UserVocabProgress> UserVocabProgresses => Set<UserVocabProgress>();
    public DbSet<UserDailyStudyStat> UserDailyStudyStats => Set<UserDailyStudyStat>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Topic>(entity =>
        {
            entity.HasIndex(t => t.Slug).IsUnique();
            entity.Property(t => t.Name).HasMaxLength(150).IsRequired();
            entity.Property(t => t.Slug).HasMaxLength(150).IsRequired();
        });

        builder.Entity<Essay>(entity =>
        {
            entity.HasQueryFilter(e => e.DeletedAt == null);
            entity.HasIndex(e => e.DeletedAt);
            entity.Property(e => e.Title).HasMaxLength(255).IsRequired();
            entity.HasOne(e => e.Topic)
                  .WithMany(t => t.Essays)
                  .HasForeignKey(e => e.TopicId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<EssaySentence>(entity =>
        {
            entity.HasQueryFilter(s => s.Essay!.DeletedAt == null);
            entity.HasIndex(s => new { s.EssayId, s.OrderIndex });
            entity.HasOne(s => s.Essay)
                  .WithMany(e => e.Sentences)
                  .HasForeignKey(s => s.EssayId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.OwnsMany(s => s.VocabularyHints, b => b.ToJson());
            entity.OwnsMany(s => s.GrammarHints, b => b.ToJson());
        });

        builder.Entity<UserEssayProgress>(entity =>
        {
            entity.HasIndex(p => new { p.UserId, p.EssayId }).IsUnique();
            entity.HasOne(p => p.User)
                  .WithMany(u => u.EssayProgresses)
                  .HasForeignKey(p => p.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(p => p.Essay)
                  .WithMany(e => e.UserProgresses)
                  .HasForeignKey(p => p.EssayId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(p => p.Essay).IsRequired(false);
        });

        builder.Entity<PicturePracticeSet>(entity =>
        {
            entity.HasQueryFilter(s => s.DeletedAt == null);
            entity.HasIndex(s => s.DeletedAt);
            entity.Property(s => s.Title).HasMaxLength(255).IsRequired();
            entity.HasOne(s => s.Topic)
                  .WithMany(t => t.PicturePracticeSets)
                  .HasForeignKey(s => s.TopicId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<PictureSentence>(entity =>
        {
            entity.HasQueryFilter(s => s.PracticeSet!.DeletedAt == null);
            entity.HasIndex(s => new { s.PracticeSetId, s.OrderIndex }).IsUnique();
            entity.Property(s => s.FirstWord).HasMaxLength(100).IsRequired();
            entity.Property(s => s.SecondWord).HasMaxLength(100).IsRequired();
            entity.Property(s => s.ImageUrl).IsRequired();
            entity.Property(s => s.ContextDescription).IsRequired();

            entity.HasOne(s => s.PracticeSet)
                  .WithMany(p => p.Sentences)
                  .HasForeignKey(s => s.PracticeSetId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.OwnsMany(s => s.SampleAnswers, b => b.ToJson());
        });

        builder.Entity<UserPictureSetProgress>(entity =>
        {
            entity.HasIndex(p => new { p.UserId, p.PracticeSetId }).IsUnique();
            entity.HasOne(p => p.User)
                  .WithMany(u => u.PictureSetProgresses)
                  .HasForeignKey(p => p.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(p => p.PracticeSet)
                  .WithMany(s => s.UserProgresses)
                  .HasForeignKey(p => p.PracticeSetId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(p => p.PracticeSet).IsRequired(false);
        });

        builder.Entity<PicturePracticeSubmission>(entity =>
        {
            entity.HasIndex(s => new { s.UserId, s.PracticeSetId });
            entity.HasIndex(s => new { s.UserId, s.CreatedAt });

            entity.OwnsMany(s => s.Answers, b => b.ToJson());

            entity.HasOne(s => s.User)
                  .WithMany(u => u.PicturePracticeSubmissions)
                  .HasForeignKey(s => s.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(s => s.PracticeSet)
                  .WithMany(p => p.Submissions)
                  .HasForeignKey(s => s.PracticeSetId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(s => s.PracticeSet).IsRequired(false);
        });

        builder.Entity<EmailPractice>(entity =>
        {
            entity.HasQueryFilter(e => e.DeletedAt == null);
            entity.HasIndex(e => e.DeletedAt);
            entity.Property(e => e.Title).HasMaxLength(255).IsRequired();
        });

        builder.Entity<EmailPracticeSentence>(entity =>
        {
            entity.HasQueryFilter(s => s.EmailPractice!.DeletedAt == null);
            entity.HasIndex(s => new { s.EmailPracticeId, s.OrderIndex }).IsUnique();
            entity.HasOne(s => s.EmailPractice)
                  .WithMany(e => e.Sentences)
                  .HasForeignKey(s => s.EmailPracticeId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.OwnsMany(s => s.VocabularyHints, b => b.ToJson());
            entity.OwnsMany(s => s.GrammarHints, b => b.ToJson());
        });

        builder.Entity<UserEmailPracticeProgress>(entity =>
        {
            entity.HasIndex(p => new { p.UserId, p.EmailPracticeId }).IsUnique();
            entity.HasOne(p => p.User)
                  .WithMany(u => u.EmailPracticeProgresses)
                  .HasForeignKey(p => p.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(p => p.EmailPractice)
                  .WithMany(e => e.UserProgresses)
                  .HasForeignKey(p => p.EmailPracticeId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(p => p.EmailPractice).IsRequired(false);
        });

        builder.Entity<EssaySubmission>(entity =>
        {
            entity.HasIndex(s => new { s.UserId, s.EssayId });
            entity.HasIndex(s => new { s.UserId, s.CreatedAt });

            entity.OwnsOne(s => s.Feedback, b =>
            {
                b.ToJson();
                b.OwnsMany(f => f.Issues);
            });

            entity.HasOne(s => s.User)
                  .WithMany(u => u.EssaySubmissions)
                  .HasForeignKey(s => s.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(s => s.Essay)
                  .WithMany(e => e.Submissions)
                  .HasForeignKey(s => s.EssayId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(s => s.Essay).IsRequired(false);
        });

        builder.Entity<EmailPracticeSubmission>(entity =>
        {
            entity.HasIndex(s => new { s.UserId, s.EmailPracticeId });
            entity.HasIndex(s => new { s.UserId, s.CreatedAt });

            entity.OwnsOne(s => s.Feedback, b =>
            {
                b.ToJson();
                b.OwnsMany(f => f.Issues);
            });

            entity.HasOne(s => s.User)
                  .WithMany(u => u.EmailPracticeSubmissions)
                  .HasForeignKey(s => s.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(s => s.EmailPractice)
                  .WithMany(e => e.Submissions)
                  .HasForeignKey(s => s.EmailPracticeId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(s => s.EmailPractice).IsRequired(false);
        });

        builder.Entity<SpeakingPractice>(entity =>
        {
            entity.HasQueryFilter(s => s.DeletedAt == null);
            entity.HasIndex(s => s.DeletedAt);
            entity.Property(s => s.Title).HasMaxLength(255).IsRequired();
            entity.Property(s => s.ImageUrl).IsRequired();

            entity.HasOne(s => s.Topic)
                  .WithMany(t => t.SpeakingPractices)
                  .HasForeignKey(s => s.TopicId)
                  .OnDelete(DeleteBehavior.SetNull);

            entity.OwnsOne(s => s.BrainstormGuide, b =>
            {
                b.ToJson();
                b.OwnsMany(g => g.Subjects);
            });

            entity.OwnsOne(s => s.ModelAnswer, b =>
            {
                b.ToJson();
                b.OwnsMany(m => m.Sections, sec =>
                {
                    sec.OwnsMany(s => s.PhoneticTags);
                });
            });
        });

        builder.Entity<ContextArticle>(entity =>
        {
            entity.HasQueryFilter(a => a.DeletedAt == null);
            entity.HasIndex(a => a.DeletedAt);
            entity.HasIndex(a => a.Slug).IsUnique();
            entity.HasIndex(a => new { a.TopicId, a.Level });

            entity.Property(a => a.Slug).HasMaxLength(255).IsRequired();
            entity.Property(a => a.TitleEn).HasMaxLength(255).IsRequired();
            entity.Property(a => a.TitleVi).HasMaxLength(255).IsRequired();
            entity.Property(a => a.Level)
                  .HasConversion<string>()
                  .HasMaxLength(20)
                  .IsRequired();

            entity.HasOne(a => a.Topic)
                  .WithMany(t => t.ContextArticles)
                  .HasForeignKey(a => a.TopicId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<ContextSentence>(entity =>
        {
            entity.HasQueryFilter(s => s.Article!.DeletedAt == null);
            entity.HasIndex(s => new { s.ArticleId, s.ParagraphIndex, s.OrderIndex });

            entity.Property(s => s.EnglishText).IsRequired();
            entity.Property(s => s.VietnameseText).IsRequired();
            entity.Property(s => s.AudioUrl).HasMaxLength(500);

            entity.HasOne(s => s.Article)
                  .WithMany(a => a.Sentences)
                  .HasForeignKey(s => s.ArticleId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Vocabulary>(entity =>
        {
            entity.HasIndex(v => v.Word);
            entity.HasIndex(v => v.CefrLevel);

            entity.Property(v => v.Word).HasMaxLength(100).IsRequired();
            entity.Property(v => v.Phonetic).HasMaxLength(100);
            entity.Property(v => v.PartOfSpeech)
                  .HasConversion<string>()
                  .HasMaxLength(20)
                  .IsRequired();
            entity.Property(v => v.CefrLevel)
                  .HasConversion<string>()
                  .HasMaxLength(10)
                  .IsRequired();

            entity.Property(v => v.VietnameseMeaning).HasMaxLength(300).IsRequired();
            entity.Property(v => v.ExampleAudioUrl).HasColumnName("AudioUrl").HasMaxLength(500);
            entity.Ignore(v => v.AudioUrl);
        });

        builder.Entity<Deck>(entity =>
        {
            entity.HasIndex(d => d.CreatedByUserId);
            entity.HasIndex(d => d.IsSystem);
            entity.HasIndex(d => d.IsPublic);

            entity.Property(d => d.Title).HasMaxLength(200).IsRequired();
            entity.Property(d => d.Description).HasMaxLength(500);
            entity.Property(d => d.Category).HasMaxLength(100);
            entity.Property(d => d.Color).HasMaxLength(100);

            entity.HasOne(d => d.CreatedByUser)
                  .WithMany(u => u.CreatedDecks)
                  .HasForeignKey(d => d.CreatedByUserId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<DeckVocabulary>(entity =>
        {
            entity.HasKey(dv => new { dv.DeckId, dv.VocabularyId });
            entity.HasIndex(dv => new { dv.DeckId, dv.OrderIndex });

            entity.HasOne(dv => dv.Deck)
                  .WithMany(d => d.DeckVocabularies)
                  .HasForeignKey(dv => dv.DeckId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(dv => dv.Vocabulary)
                  .WithMany(v => v.DeckVocabularies)
                  .HasForeignKey(dv => dv.VocabularyId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<UserVocabProgress>(entity =>
        {
            entity.HasIndex(p => new { p.UserId, p.VocabularyId }).IsUnique();
            entity.HasIndex(p => new { p.UserId, p.NextReviewAt });
            entity.Property(p => p.State)
                  .HasConversion<string>()
                  .HasMaxLength(20)
                  .IsRequired();

            entity.HasOne(p => p.User)
                  .WithMany(u => u.VocabProgresses)
                  .HasForeignKey(p => p.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(p => p.Vocabulary)
                  .WithMany(v => v.UserProgresses)
                  .HasForeignKey(p => p.VocabularyId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<UserDailyStudyStat>(entity =>
        {
            entity.HasIndex(s => new { s.UserId, s.StudyDate }).IsUnique();

            entity.HasOne(s => s.User)
                  .WithMany(u => u.DailyStudyStats)
                  .HasForeignKey(s => s.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
