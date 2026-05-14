using System.ComponentModel.DataAnnotations;

namespace ExpenseTracker.API.Dtos
{
    public class CreateTransactionDto
    {
        [Required(ErrorMessage = "Vui lòng nhập số tiền.")]
        [Range(0.01, double.MaxValue, ErrorMessage = "Số tiền phải lớn hơn 0.")]
        public decimal Amount { get; set; }

        [Required(ErrorMessage = "Vui lòng chọn danh mục.")]
        public int CategoryId { get; set; }

        public DateTime Date { get; set; } = DateTime.UtcNow;

        [StringLength(500)]
        public string? Note { get; set; }
        public int Type { get; set; }
    }
}