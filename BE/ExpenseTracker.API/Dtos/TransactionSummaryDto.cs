using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ExpenseTracker.API.Dtos
{
    public class TransactionSummaryDto
    {
        public decimal TotalIncome { get; set; }
        public decimal TotalExpense { get; set; }
        public decimal Balance { get; set; }
        public string HighestExpenseCategory { get; set; } = string.Empty;
        public List<CategoryExpenseDto> ExpenseByCategory { get; set; } = new List<CategoryExpenseDto>();
    }

    public class CategoryExpenseDto
    {
        public string CategoryName { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
    }
}