using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ExpenseTracker.API.Models
{
    public class Category
    {
        public int ID { get; set; }
        public string Name { get; set; } = null!;
        public int Types { get; set; }
        public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
    }
}