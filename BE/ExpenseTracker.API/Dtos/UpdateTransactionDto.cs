using System.ComponentModel.DataAnnotations;

namespace ExpenseTracker.API.Dtos
{
    public class UpdateTransactionDto
    {
        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Số tiền phải lớn hơn 0.")]
        public decimal Amount { get; set; }

        [Required]
        public int CategoryId { get; set; }

        public DateTime Date { get; set; }

        [StringLength(500)]
        public string? Description { get; set; }
        public string? Note { get; set; }
        public int Type { get; set; }
    }
}