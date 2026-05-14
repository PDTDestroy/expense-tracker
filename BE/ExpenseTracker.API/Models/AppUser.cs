using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;

namespace ExpenseTracker.API.Models
{
    public class AppUser : IdentityUser
    {
        /* public int ID { get; set; }
        // public int Username { get; set; }
        // public int Emai { get; set; }
          public int Password { get; set; } */
        public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
    }
}