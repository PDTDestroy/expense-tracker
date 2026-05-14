using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using ExpenseTracker.API.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;


namespace ExpenseTracker.API.Data
{
            public class AppDbContext : IdentityDbContext<AppUser>
            {
                public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
                {
                }

                 public DbSet<AppUser> AppUsers { get; set; }
                 public DbSet<Category> Categories { get; set; }
                public DbSet<Transaction> Transactions { get; set; }
                
        
                protected override void OnModelCreating(ModelBuilder modelBuilder)
                {
                 base.OnModelCreating(modelBuilder);
                    modelBuilder.Entity<Transaction>()
                    .Property(t => t.Amount)
                        .HasColumnType("decimal(18,2)");
                  // Bắt đầu Seed dữ liệu cho bảng Categories
                    modelBuilder.Entity<Category>().HasData(
                     new Category { ID = 1, Name = "Ăn uống" },
                     new Category { ID = 2, Name = "Di Chuyển" },
                     new Category { ID = 3, Name = "Lương" },
                     new Category { ID = 4, Name = "Giải trí" },
                     new Category { ID = 5, Name = "Mua sắm" },
                     new Category { ID = 6, Name = "Khác" }
                    );
                }
             }
 }