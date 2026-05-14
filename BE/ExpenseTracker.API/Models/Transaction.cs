using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ExpenseTracker.API.Models
{
    public class Transaction
    {
        public int Id { get; set; }
        public decimal Amount { get; set; }
        public string Description { get; set; } = string.Empty;
        public DateTime Date { get; set; } = DateTime.Now;
        public string? Note { get; set; }
        public int Type { get; set; }

        // Foreign Keys
        public string AppUserId { get; set; } = null!;
        public AppUser AppUser { get; set; } = null!;

        public int CategoryId { get; set; }
        public Category Category { get; set; } = null!;
        
    }
}