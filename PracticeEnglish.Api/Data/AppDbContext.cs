using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using PracticeEnglish.Api.Entities;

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
            entity.Property(e => e.Title).HasMaxLength(255).IsRequired();
            entity.HasOne(e => e.Topic)
                  .WithMany(t => t.Essays)
                  .HasForeignKey(e => e.TopicId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<EssaySentence>(entity =>
        {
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
        });

        builder.Entity<PicturePracticeSet>(entity =>
        {
            entity.Property(s => s.Title).HasMaxLength(255).IsRequired();
            entity.HasOne(s => s.Topic)
                  .WithMany(t => t.PicturePracticeSets)
                  .HasForeignKey(s => s.TopicId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<PictureSentence>(entity =>
        {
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
        });
    }
}
