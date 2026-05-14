using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.ComponentModel.DataAnnotations;
using ExpenseTracker.API.Data;
using ExpenseTracker.API.Dtos;
using ExpenseTracker.API.Models;

namespace ExpenseTracker.API.Controllers
{
    // --- KHU VỰC ĐỊNH NGHĨA DTO (Gộp từ 2 file cũ của ngài) ---

    public class CreateTransactionDto
    {
        [Required(ErrorMessage = "Vui lòng nhập số tiền.")]
        [Range(0.01, double.MaxValue, ErrorMessage = "Số tiền phải lớn hơn 0.")]
        public decimal Amount { get; set; }

        [Required(ErrorMessage = "Vui lòng chọn danh mục.")]
        public int CategoryId { get; set; }

        public DateTime Date { get; set; } = DateTime.UtcNow;

        [StringLength(500)]
        public string? Description { get; set; }
        public string? Note { get; set; }
        public int Type { get; set; }

    }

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

    // --- CẤU TRÚC CONTROLLER XỬ LÝ LOGIC ---

    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class TransactionsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public TransactionsController(AppDbContext context)
        {
            _context = context;
        }
        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            // Lấy toàn bộ danh mục từ database để gửi về giao diện
            var categories = await _context.Categories.ToListAsync();
            return Ok(categories);
        }
        // Task 14: Lấy danh sách giao dịch của user đang login
        [HttpGet]
        public async Task<IActionResult> GetUserTransactions()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var transactions = await _context.Transactions
                .Where(t => t.AppUserId == userId)
                .Include(t => t.Category)
                .OrderByDescending(t => t.Date)
                .ToListAsync();

            return Ok(transactions);
        }

        // Task 15: Tạo mới, tự gán UserId, validate số tiền > 0 (via DTO)
        [HttpPost]
        public async Task<IActionResult> PostTransaction(CreateTransactionDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var transaction = new Transaction
            {
                Amount = dto.Amount,
                CategoryId = dto.CategoryId,
                Date = dto.Date.ToUniversalTime(),
                Description = dto.Description ?? string.Empty,
                Note = dto.Note,
                Type = dto.Type,
                AppUserId = userId 
            };

            _context.Transactions.Add(transaction);
            await _context.SaveChangesAsync();
            await _context.Entry(transaction).Reference(t => t.Category).LoadAsync();

            return Ok(transaction);
        }

        // Task 16: Cập nhật, kiểm tra đúng chủ sở hữu (Owner)
        [HttpPut("{id}")]
        public async Task<IActionResult> PutTransaction(int id, UpdateTransactionDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var existingTransaction = await _context.Transactions
                .FirstOrDefaultAsync(t => t.Id == id && t.AppUserId == userId);

            if (existingTransaction == null)
            {
                return NotFound(new { message = "Giao dịch không tồn tại hoặc ngài không phải chủ sở hữu." });
            }

            existingTransaction.Amount = dto.Amount;
            existingTransaction.CategoryId = dto.CategoryId;
            existingTransaction.Date = dto.Date.ToUniversalTime();
            existingTransaction.Description = dto.Note ?? string.Empty;
            existingTransaction.Type = dto.Type;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // Task 17: Xoá, trả 404 nếu không phải của mình
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTransaction(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var transaction = await _context.Transactions
                .FirstOrDefaultAsync(t => t.Id == id && t.AppUserId == userId);

            if (transaction == null)
            {
                return NotFound(new { message = "Lỗi: Không tìm thấy giao dịch hoặc truy cập trái phép." });
            }

            _context.Transactions.Remove(transaction);
            await _context.SaveChangesAsync();

            return NoContent();
        }
        // Task 18: Lấy chi tiết 1 giao dịch
        [HttpGet("{id}")]
        public async Task<IActionResult> GetTransaction(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var transaction = await _context.Transactions
                .Include(t => t.Category) // Lấy kèm thông tin chi tiết của danh mục
                .FirstOrDefaultAsync(t => t.Id == id && t.AppUserId == userId);

            if (transaction == null)
            {
                return NotFound(new { message = "Không tìm thấy giao dịch hoặc ngài không có quyền truy cập." });
            }

            return Ok(transaction);
        }
        // Task 20
                [HttpGet("summary")]
        public async Task<ActionResult<TransactionSummaryDto>> GetSummary([FromQuery] int year, [FromQuery] int? month)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            // Bổ sung .Include() để nạp dữ liệu bảng Category
            var query = _context.Transactions
                .Include(t => t.Category) 
                .Where(t => t.AppUserId == userId && t.Date.Year == year);

            if (month.HasValue)
            {
                query = query.Where(t => t.Date.Month == month.Value);
            }

            // 1. Kéo dữ liệu về RAM (Lúc này t.Category đã có dữ liệu đầy đủ)
            var transactions = await query.ToListAsync();

            // 2. Tính toán trên RAM
            var totalIncome = transactions
                .Where(t => t.Type == 1) 
                 .Sum(t => t.Amount);
            var totalExpense = transactions
                .Where(t => t.Type == 0)
                .Sum(t => t.Amount);

            var balance = totalIncome - totalExpense;

            // 3. Phân nhóm danh mục
            var categoryBreakdown = transactions
                .Where(t => t.Type == 0 && t.Category != null)
                .GroupBy(t => t.Category.Name)
                .Select(g => new CategoryExpenseDto
                {
                    CategoryName = g.Key,
                    TotalAmount = g.Sum(t => t.Amount)
                })
                .OrderByDescending(c => c.TotalAmount)
                .ToList();

            var highestCategory = categoryBreakdown.FirstOrDefault()?.CategoryName ?? "Chưa có dữ liệu chi tiêu";

            return Ok(new TransactionSummaryDto
            {
                TotalIncome = totalIncome,
                TotalExpense = totalExpense,
                Balance = balance,
                HighestExpenseCategory = highestCategory,
                ExpenseByCategory = categoryBreakdown
            });
        }
        //Task 21
        [HttpGet("summary/monthly")]
        public async Task<ActionResult<IEnumerable<MonthlySummaryDto>>> GetMonthlySummary([FromQuery] int year)
        {
            // 1. Xác thực danh tính người dùng
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            // 2. Tải TOÀN BỘ giao dịch trong năm của người dùng này về bộ nhớ
            var transactions = await _context.Transactions
                .Include(t => t.Category)
                .Where(t => t.AppUserId == userId && t.Date.Year == year)
                .ToListAsync();

            // 3. Sử dụng LINQ GroupBy để nhóm dữ liệu theo từng tháng
            var groupedData = transactions
                .GroupBy(t => t.Date.Month)
                .Select(g => new MonthlySummaryDto
                {
                    Month = g.Key,
                    // Quy ước: 1 là Thu, 0 là Chi (ngài có thể điều chỉnh theo database thực tế)
                    TotalIncome = g.Where(t => t.Type == 1).Sum(t => t.Amount),
                    TotalExpense = g.Where(t => t.Type == 0).Sum(t => t.Amount)
                })
                .ToList();

            // 4. Thuật toán tự động lấp đầy 12 tháng (Rất quan trọng cho biểu đồ Chart.js)
            // Nếu tháng nào không có giao dịch, hệ thống sẽ tự động gán Thu = 0, Chi = 0
            var fullYearSummary = Enumerable.Range(1, 12).Select(month => 
            {
                var existingData = groupedData.FirstOrDefault(m => m.Month == month);
                return existingData ?? new MonthlySummaryDto { Month = month, TotalIncome = 0, TotalExpense = 0 };
            }).ToList();

            // 5. Kết xuất dữ liệu
            return Ok(fullYearSummary);
        }
    }
}