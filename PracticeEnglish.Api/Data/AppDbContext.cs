using System.Text.Json;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using PracticeEnglish.Api.Entities;
using PracticeEnglish.Api.Entities.Enums;

namespace PracticeEnglish.Api.Data;

public class AppDbContext : IdentityDbContext<AppUser, AppRole, string>
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Permission> Permissions => Set<Permission>();
    public DbSet<RolePermission> RolePermissions => Set<RolePermission>();
    public DbSet<UserSession> UserSessions => Set<UserSession>();

    public DbSet<Topic> Topics => Set<Topic>();
    public DbSet<Article> Articles => Set<Article>();
    public DbSet<ArticleSentence> ArticleSentences => Set<ArticleSentence>();
    public DbSet<UserArticleProgress> UserArticleProgresses => Set<UserArticleProgress>();
    public DbSet<ArticleSubmission> ArticleSubmissions => Set<ArticleSubmission>();
    public DbSet<PicturePracticeSet> PicturePracticeSets => Set<PicturePracticeSet>();
    public DbSet<PictureSentence> PictureSentences => Set<PictureSentence>();
    public DbSet<UserPictureSetProgress> UserPictureSetProgresses => Set<UserPictureSetProgress>();
    public DbSet<PicturePracticeSubmission> PicturePracticeSubmissions => Set<PicturePracticeSubmission>();
    public DbSet<SpeakingPractice> SpeakingPractices => Set<SpeakingPractice>();
    public DbSet<Vocabulary> Vocabularies => Set<Vocabulary>();
    public DbSet<Deck> Decks => Set<Deck>();
    public DbSet<DeckVocabulary> DeckVocabularies => Set<DeckVocabulary>();
    public DbSet<UserVocabProgress> UserVocabProgresses => Set<UserVocabProgress>();
    public DbSet<UserDailyStudyStat> UserDailyStudyStats => Set<UserDailyStudyStat>();
    public DbSet<ToeicExam> ToeicExams => Set<ToeicExam>();
    public DbSet<ToeicQuestionGroup> ToeicQuestionGroups => Set<ToeicQuestionGroup>();
    public DbSet<ToeicQuestion> ToeicQuestions => Set<ToeicQuestion>();
    public DbSet<ToeicExamSession> ToeicExamSessions => Set<ToeicExamSession>();
    public DbSet<ToeicExamSubmission> ToeicExamSubmissions => Set<ToeicExamSubmission>();
    public DbSet<ToeicQuestionDailyStat> ToeicQuestionDailyStats => Set<ToeicQuestionDailyStat>();
    public DbSet<UserToeicDictationProgress> UserToeicDictationProgresses => Set<UserToeicDictationProgress>();
    public DbSet<UserToeicWrongQuestion> UserToeicWrongQuestions => Set<UserToeicWrongQuestion>();
    public DbSet<UserCreditWallet> UserCreditWallets => Set<UserCreditWallet>();
    public DbSet<CreditTransaction> CreditTransactions => Set<CreditTransaction>();
    public DbSet<AiCreditSetting> AiCreditSettings => Set<AiCreditSetting>();
    public DbSet<Feedback> Feedbacks => Set<Feedback>();
    public DbSet<FeedbackMessage> FeedbackMessages => Set<FeedbackMessage>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<UserBroadcastNotificationRead> UserBroadcastNotificationReads => Set<UserBroadcastNotificationRead>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<AppUser>(entity =>
        {
            entity.HasIndex(u => u.CreatedAt);
            entity.Property(u => u.LockedReason).HasMaxLength(500);
            entity.HasOne(u => u.LockedBy)
                  .WithMany()
                  .HasForeignKey(u => u.LockedById)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<UserSession>(entity =>
        {
            entity.HasIndex(s => s.TokenHash).IsUnique();
            entity.HasIndex(s => s.PreviousTokenHash);
            entity.HasIndex(s => new { s.UserId, s.RevokedAt, s.ExpiresAt });

            entity.Property(s => s.TokenHash).HasMaxLength(64).IsRequired();
            entity.Property(s => s.PreviousTokenHash).HasMaxLength(64);
            entity.Property(s => s.DeviceName).HasMaxLength(150).IsRequired();
            entity.Property(s => s.Browser).HasMaxLength(64);
            entity.Property(s => s.OperatingSystem).HasMaxLength(64);
            entity.Property(s => s.UserAgent).HasMaxLength(512);
            entity.Property(s => s.IpAddress).HasMaxLength(64);
            entity.Property(s => s.RevokedReason).HasMaxLength(64);

            entity.HasOne(s => s.User)
                  .WithMany(u => u.Sessions)
                  .HasForeignKey(s => s.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<AppRole>(entity =>
        {
            entity.HasIndex(r => r.HierarchyLevel);
            entity.Property(r => r.DisplayName).HasMaxLength(100).IsRequired();
            entity.Property(r => r.Description).HasMaxLength(500);
        });

        builder.Entity<Permission>(entity =>
        {
            entity.HasKey(p => p.Code);
            entity.Property(p => p.Code).HasMaxLength(100);
            entity.Property(p => p.Module).HasMaxLength(50).IsRequired();
            entity.Property(p => p.Name).HasMaxLength(120).IsRequired();
            entity.Property(p => p.Description).HasMaxLength(300);
        });

        builder.Entity<RolePermission>(entity =>
        {
            entity.HasKey(rp => new { rp.RoleId, rp.PermissionCode });

            entity.HasOne(rp => rp.Role)
                  .WithMany(r => r.RolePermissions)
                  .HasForeignKey(rp => rp.RoleId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(rp => rp.Permission)
                  .WithMany(p => p.RolePermissions)
                  .HasForeignKey(rp => rp.PermissionCode)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Topic>(entity =>
        {
            entity.HasIndex(t => t.Slug).IsUnique();
            entity.Property(t => t.Name).HasMaxLength(150).IsRequired();
            entity.Property(t => t.Slug).HasMaxLength(150).IsRequired();
        });

        builder.Entity<Article>(entity =>
        {
            entity.HasQueryFilter(a => a.DeletedAt == null);
            entity.HasIndex(a => a.DeletedAt);
            entity.HasIndex(a => a.Slug).IsUnique();
            entity.HasIndex(a => new { a.TopicId, a.Type, a.Level });

            entity.Property(a => a.Slug).HasMaxLength(255).IsRequired();
            entity.Property(a => a.TitleEn).HasMaxLength(255).IsRequired();
            entity.Property(a => a.TitleVi).HasMaxLength(255);
            entity.Property(a => a.Summary).HasMaxLength(1000);
            entity.Property(a => a.AudioUrl).HasMaxLength(500);
            entity.Property(a => a.Type)
                  .HasConversion<string>()
                  .HasMaxLength(20)
                  .IsRequired();
            entity.Property(a => a.Level)
                  .HasConversion<string>()
                  .HasMaxLength(20)
                  .IsRequired();

            entity.HasOne(a => a.Topic)
                  .WithMany(t => t.Articles)
                  .HasForeignKey(a => a.TopicId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<ArticleSentence>(entity =>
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

            entity.OwnsMany(s => s.GrammarHints, b => b.ToJson());

            entity.OwnsMany(s => s.Vocabularies, b =>
            {
                b.ToJson();
                b.Property(v => v.PartOfSpeech).HasConversion<string>();
                b.Property(v => v.CefrLevel).HasConversion<string>();
            });
        });

        builder.Entity<UserArticleProgress>(entity =>
        {
            entity.HasIndex(p => new { p.UserId, p.ArticleId }).IsUnique();
            entity.HasOne(p => p.User)
                  .WithMany(u => u.ArticleProgresses)
                  .HasForeignKey(p => p.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(p => p.Article)
                  .WithMany(a => a.UserProgresses)
                  .HasForeignKey(p => p.ArticleId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(p => p.Article).IsRequired(false);
        });

        builder.Entity<ArticleSubmission>(entity =>
        {
            entity.HasIndex(s => new { s.UserId, s.ArticleId });
            entity.HasIndex(s => new { s.UserId, s.CreatedAt });

            entity.OwnsOne(s => s.Feedback, b =>
            {
                b.ToJson();
                b.OwnsOne(f => f.CriteriaScores);
                b.OwnsMany(f => f.Issues);
            });

            entity.HasOne(s => s.User)
                  .WithMany(u => u.ArticleSubmissions)
                  .HasForeignKey(s => s.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(s => s.Article)
                  .WithMany(a => a.Submissions)
                  .HasForeignKey(s => s.ArticleId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(s => s.Article).IsRequired(false);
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
            entity.HasIndex(s => s.StudyDate);

            entity.HasOne(s => s.User)
                  .WithMany(u => u.DailyStudyStats)
                  .HasForeignKey(s => s.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<ToeicExam>(entity =>
        {
            entity.HasQueryFilter(e => e.DeletedAt == null);
            entity.HasIndex(e => e.DeletedAt);
            entity.HasIndex(e => e.Slug).IsUnique();
            entity.HasIndex(e => new { e.Source, e.Year, e.IsPublished });

            entity.Property(e => e.Slug).HasMaxLength(150).IsRequired();
            entity.Property(e => e.Title).HasMaxLength(255).IsRequired();
            entity.Property(e => e.Description).HasMaxLength(1000);
            entity.Property(e => e.AudioUrl).HasMaxLength(500);
            entity.Property(e => e.Source)
                  .HasConversion<string>()
                  .HasMaxLength(20)
                  .IsRequired();
        });

        builder.Entity<ToeicQuestionGroup>(entity =>
        {
            entity.HasQueryFilter(g => g.Exam.DeletedAt == null);
            entity.HasIndex(g => new { g.ExamId, g.PartNumber, g.OrderIndex });
            entity.HasIndex(g => new { g.ExamId, g.GroupCode }).IsUnique();

            entity.Property(g => g.GroupCode).HasMaxLength(64).IsRequired();
            entity.Property(g => g.Title).HasMaxLength(255);
            entity.Property(g => g.Instructions).HasMaxLength(500);
            entity.Property(g => g.AudioUrl).HasMaxLength(500);
            entity.Property(g => g.ImageUrl).HasMaxLength(500);
            entity.Property(g => g.ImageAlt).HasMaxLength(255);

            entity.HasOne(g => g.Exam)
                  .WithMany(e => e.Groups)
                  .HasForeignKey(g => g.ExamId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(g => g.Exam).IsRequired(false);

            entity.OwnsMany(g => g.Passages, b =>
            {
                b.ToJson();
                b.OwnsMany(p => p.EvidenceRegions);
            });
            entity.OwnsMany(g => g.TranscriptSentences, b => b.ToJson());
            entity.OwnsMany(g => g.EvidenceRegions, b => b.ToJson());
            entity.OwnsMany(g => g.TargetVocabularies, b => b.ToJson());
        });

        builder.Entity<ToeicQuestion>(entity =>
        {
            entity.HasQueryFilter(q => q.Exam.DeletedAt == null);
            entity.HasIndex(q => new { q.ExamId, q.QuestionNumber }).IsUnique();
            entity.HasIndex(q => new { q.ExamId, q.PartNumber, q.QuestionNumber });

            entity.Property(q => q.CorrectChoice)
                  .HasConversion<string>()
                  .HasMaxLength(5)
                  .IsRequired();

            entity.HasOne(q => q.Exam)
                  .WithMany(e => e.Questions)
                  .HasForeignKey(q => q.ExamId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(q => q.Group)
                  .WithMany(g => g.Questions)
                  .HasForeignKey(q => q.GroupId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(q => q.Exam).IsRequired(false);

            entity.OwnsMany(q => q.Options, b => b.ToJson());
            entity.OwnsOne(q => q.Explanation, b => b.ToJson());
            entity.OwnsMany(q => q.TargetVocabularies, b => b.ToJson());
        });

        builder.Entity<ToeicExamSession>(entity =>
        {
            entity.HasQueryFilter(s => s.Exam.DeletedAt == null);
            entity.HasIndex(s => new { s.UserId, s.ExamId, s.Mode }).IsUnique();
            entity.HasIndex(s => new { s.ExamId, s.IsSubmitted, s.LastActiveAt });

            entity.Property(s => s.Mode)
                  .HasConversion<string>()
                  .HasMaxLength(20)
                  .IsRequired();

            entity.HasOne(s => s.User)
                  .WithMany()
                  .HasForeignKey(s => s.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(s => s.Exam)
                  .WithMany(e => e.Sessions)
                  .HasForeignKey(s => s.ExamId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(s => s.Exam).IsRequired(false);

            entity.OwnsMany(s => s.Answers, b => b.ToJson());
            entity.OwnsMany(s => s.PartTimeSpent, b => b.ToJson());
        });

        builder.Entity<ToeicExamSubmission>(entity =>
        {
            entity.HasQueryFilter(s => s.Exam.DeletedAt == null);
            entity.HasIndex(s => new { s.UserId, s.ExamId });
            entity.HasIndex(s => new { s.UserId, s.CompletedAt });
            entity.HasIndex(s => new { s.ExamId, s.CompletedAt, s.Mode })
                  .IsDescending(false, true, false);

            entity.Property(s => s.Mode)
                  .HasConversion<string>()
                  .HasMaxLength(20)
                  .IsRequired();
            entity.Property(s => s.CefrLevel)
                  .HasConversion<string>()
                  .HasMaxLength(10)
                  .IsRequired();
            entity.Property(s => s.ProficiencySummary).HasMaxLength(500);

            entity.HasOne(s => s.User)
                  .WithMany()
                  .HasForeignKey(s => s.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(s => s.Exam)
                  .WithMany(e => e.Submissions)
                  .HasForeignKey(s => s.ExamId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(s => s.Exam).IsRequired(false);

            entity.OwnsMany(s => s.Answers, b => b.ToJson());
            entity.OwnsMany(s => s.PartPerformances, b => b.ToJson());
        });

        builder.Entity<ToeicQuestionDailyStat>(entity =>
        {
            entity.HasQueryFilter(s => s.Exam.DeletedAt == null);
            entity.HasKey(s => new { s.ExamId, s.StatDate, s.Mode, s.QuestionNumber });
            entity.HasIndex(s => new { s.ExamId, s.Mode, s.StatDate });

            entity.Property(s => s.Mode)
                  .HasConversion<string>()
                  .HasMaxLength(20)
                  .IsRequired();

            entity.HasOne(s => s.Exam)
                  .WithMany()
                  .HasForeignKey(s => s.ExamId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(s => s.Exam).IsRequired(false);
        });

        builder.Entity<UserToeicDictationProgress>(entity =>
        {
            entity.HasQueryFilter(p => p.Exam.DeletedAt == null);
            entity.HasIndex(p => new { p.UserId, p.ExamId }).IsUnique();
            entity.Property(p => p.LastSentenceId).HasMaxLength(128);

            entity.HasOne(p => p.User)
                  .WithMany()
                  .HasForeignKey(p => p.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(p => p.Exam)
                  .WithMany(e => e.DictationProgresses)
                  .HasForeignKey(p => p.ExamId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(p => p.Exam).IsRequired(false);
        });

        builder.Entity<UserToeicWrongQuestion>(entity =>
        {
            entity.HasQueryFilter(w => w.Exam.DeletedAt == null);
            entity.HasIndex(w => new { w.UserId, w.QuestionId }).IsUnique();
            entity.HasIndex(w => new { w.UserId, w.PartNumber, w.LastWrongAt });

            entity.Property(w => w.LastSelectedChoice)
                  .HasConversion<string>()
                  .HasMaxLength(10);

            entity.HasOne(w => w.User)
                  .WithMany()
                  .HasForeignKey(w => w.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(w => w.Exam)
                  .WithMany()
                  .HasForeignKey(w => w.ExamId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(w => w.Question)
                  .WithMany()
                  .HasForeignKey(w => w.QuestionId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(w => w.Exam).IsRequired(false);
        });

        builder.Entity<UserCreditWallet>(entity =>
        {
            entity.HasKey(w => w.UserId);
            entity.Property(w => w.Balance).HasPrecision(18, 4);
            entity.Property(w => w.ReservedBalance).HasPrecision(18, 4);

            entity.HasOne(w => w.User)
                  .WithOne()
                  .HasForeignKey<UserCreditWallet>(w => w.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<CreditTransaction>(entity =>
        {
            entity.HasIndex(t => new { t.UserId, t.CreatedAt });
            entity.Property(t => t.Type)
                  .HasConversion<string>()
                  .HasMaxLength(30)
                  .IsRequired();
            entity.Property(t => t.Amount).HasPrecision(18, 4);
            entity.Property(t => t.BalanceAfter).HasPrecision(18, 4);
            entity.Property(t => t.Description).HasMaxLength(300).IsRequired();

            entity.HasOne(t => t.User)
                  .WithMany()
                  .HasForeignKey(t => t.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(t => t.CreatedBy)
                  .WithMany()
                  .HasForeignKey(t => t.CreatedById)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<AiCreditSetting>(entity =>
        {
            entity.HasKey(s => s.Id);
            entity.Property(s => s.Id).ValueGeneratedNever();
            entity.Property(s => s.InputTokenRate).HasPrecision(18, 8);
            entity.Property(s => s.OutputTokenRate).HasPrecision(18, 8);
            entity.Property(s => s.MinRequiredBalance).HasPrecision(18, 4);
            entity.Property(s => s.SignupBonusCredits).HasPrecision(18, 4);
        });

        var stringListConverter = new ValueConverter<List<string>, string>(
            v => JsonSerializer.Serialize(v, (JsonSerializerOptions?)null),
            v => DeserializeStringList(v));

        var stringListComparer = new ValueComparer<List<string>>(
            (c1, c2) => (c1 ?? new List<string>()).SequenceEqual(c2 ?? new List<string>()),
            c => c.Aggregate(0, (a, v) => HashCode.Combine(a, v.GetHashCode())),
            c => c.ToList());

        builder.Entity<Feedback>(entity =>
        {
            entity.HasIndex(f => new { f.Status, f.CreatedAt });
            entity.HasIndex(f => new { f.Category, f.CreatedAt });
            entity.HasIndex(f => new { f.UserId, f.CreatedAt });

            entity.Property(f => f.Category)
                  .HasConversion<string>()
                  .HasMaxLength(30)
                  .IsRequired();

            entity.Property(f => f.Status)
                  .HasConversion<string>()
                  .HasMaxLength(30)
                  .IsRequired();

            entity.Property(f => f.Content).HasMaxLength(3000).IsRequired();
            entity.Property(f => f.ContactEmail).HasMaxLength(254);
            entity.Property(f => f.PageUrl).HasMaxLength(500);
            entity.Property(f => f.UserAgent).HasMaxLength(512);

            entity.Property(f => f.AttachmentUrls)
                  .HasConversion(stringListConverter, stringListComparer)
                  .HasColumnType("jsonb")
                  .IsRequired();

            entity.HasOne(f => f.User)
                  .WithMany()
                  .HasForeignKey(f => f.UserId)
                  .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(f => f.HandledBy)
                  .WithMany()
                  .HasForeignKey(f => f.HandledById)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<FeedbackMessage>(entity =>
        {
            entity.HasIndex(m => new { m.FeedbackId, m.CreatedAt });

            entity.Property(m => m.Content).HasMaxLength(2000).IsRequired();

            entity.Property(m => m.AttachmentUrls)
                  .HasConversion(stringListConverter, stringListComparer)
                  .HasColumnType("jsonb")
                  .IsRequired();

            entity.HasOne(m => m.Feedback)
                  .WithMany(f => f.Messages)
                  .HasForeignKey(m => m.FeedbackId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(m => m.SenderUser)
                  .WithMany()
                  .HasForeignKey(m => m.SenderUserId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<Notification>(entity =>
        {
            entity.HasIndex(n => new { n.UserId, n.IsRead, n.CreatedAt });
            entity.HasIndex(n => new { n.UserId, n.GroupKey });
            entity.HasIndex(n => n.CreatedAt);

            entity.Property(n => n.Type)
                  .HasConversion<string>()
                  .HasMaxLength(32)
                  .IsRequired();

            entity.Property(n => n.Title).HasMaxLength(150).IsRequired();
            entity.Property(n => n.Content).HasMaxLength(1000).IsRequired();
            entity.Property(n => n.ActionUrl).HasMaxLength(500);
            entity.Property(n => n.GroupKey).HasMaxLength(100);

            entity.HasOne(n => n.User)
                  .WithMany()
                  .HasForeignKey(n => n.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(n => n.CreatedBy)
                  .WithMany()
                  .HasForeignKey(n => n.CreatedById)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<UserBroadcastNotificationRead>(entity =>
        {
            entity.HasKey(r => new { r.UserId, r.NotificationId });
            entity.HasIndex(r => new { r.UserId, r.IsDismissed, r.ReadAt });

            entity.HasOne(r => r.User)
                  .WithMany()
                  .HasForeignKey(r => r.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(r => r.Notification)
                  .WithMany(n => n.BroadcastReads)
                  .HasForeignKey(r => r.NotificationId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }

    private static List<string> DeserializeStringList(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            return [];
        }

        var trimmed = json.Trim();
        if (!trimmed.StartsWith('['))
        {
            return [];
        }

        try
        {
            return JsonSerializer.Deserialize<List<string>>(trimmed, (JsonSerializerOptions?)null) ?? [];
        }
        catch (JsonException)
        {
            return [];
        }
    }
}
