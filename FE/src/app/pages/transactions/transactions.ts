import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TransactionService, TransactionServices } from '../../services/transactionServices';
import {CategoryService,Category} from '../../services/category';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule], // Chuyển sang ReactiveFormsModule
  templateUrl: './transactions.html',
})
export class TransactionListComponent implements OnInit {
  private categoryService = inject(CategoryService);
  public categories = signal<Category[]>([]);
  private fb = inject(FormBuilder);
  private transactionService = inject(TransactionService);

  public transactions = signal<TransactionServices[]>([]);
  public isLoading = signal<boolean>(true);
  public showForm = signal<boolean>(false); // Trạng thái đóng/mở form
  public editingId = signal<number | string | null>(null);
  constructor(private router: Router) {}
  public transactionForm: FormGroup = this.fb.group({
    description: ['', [Validators.required, Validators.minLength(3)]], // Đổi title thành description
    amount: [null, [Validators.required, Validators.min(1000)]],
    // LOẠI BỎ trường 'type' ở đây, vì Thu/Chi được quyết định bởi CategoryId
    date: [new Date().toISOString().substring(0, 10), Validators.required], // Đổi transactionDate thành date
    categoryId: [1], // ID = 1 sẽ tự động quyết định đây là Thu hay Chi bên backend
    note: [''], // Đổi notes thành note
    type: [0, Validators.required],
  });
  public setTransactionType(val: number): void {
    this.transactionForm.patchValue({ type: val });
  }
  // THÊM ĐOẠN NÀY VÀO THƯA NGÀI: Giao thức cập nhật loại giao dịch
  public editTransaction(tx: TransactionServices): void {
    this.editingId.set(tx.id || null);
    this.showForm.set(true);

    this.transactionForm.patchValue({
      description: tx.description, // Dùng description
      amount: tx.amount,
      type: tx.type,
      date: typeof tx.date === 'string' ? tx.date.substring(0, 10) : tx.date, // Dùng date
      categoryId: tx.categoryId,
      note: tx.note, // Dùng note
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  ngOnInit(): void {
    this.fetchData();
    this.fetchCategories();
  }

  // Giao thức gửi dữ liệu về máy chủ
  public onSubmit(): void {
    if (this.transactionForm.valid) {
      const formData: TransactionServices = this.transactionForm.value;
      const currentId = this.editingId();

      if (currentId) {
        // Lệnh cập nhật bản ghi hiện có
        this.transactionService.update(currentId, formData).subscribe({
          next: () => {
            // Giao thức cập nhật tức thì: Thay thế bản ghi cũ bằng dữ liệu từ formData
            this.transactions.update((list) =>
              list.map((tx) => (tx.id === currentId ? { ...tx, ...formData } : tx)),
            );
            this.finalizeForm();
            console.log('Hệ thống đã cập nhật bảng dữ liệu thành công, thưa ngài.');
          },
          error: (err) => console.error('Lỗi cập nhật:', err),
        });
      } else {
        this.transactionService.create(formData).subscribe({
          next: (res) => {
            this.fetchData();
            this.transactions.update((current) => [res, ...current]);
            this.finalizeForm();
          },
        });
      }
    }
  }
  private finalizeForm(): void {
    this.transactionForm.reset({
      type: 0,
      date: new Date().toISOString().substring(0, 10),
      categoryId: 1,
      description: '',
      amount: null,
      note: '',
    });
    this.showForm.set(false);
    this.editingId.set(null);
  }
  private fetchData(): void {
    this.isLoading.set(true);
    this.transactionService.getAll().subscribe({
      next: (data) => {
        this.transactions.set(data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }
  /**
   * Kích hoạt giao thức tiêu hủy giao dịch
   * @param id Mã định danh của giao dịch
   */
  public deleteTransaction(id: number | string | undefined): void {
    // Hệ thống phòng ngự: Không thực thi nếu ID không tồn tại
    if (!id) return;

    // Kích hoạt hộp thoại xác nhận bảo mật
    const isConfirmed = window.confirm(
      'Ngài có chắc chắn muốn xóa vĩnh viễn giao dịch này khỏi hệ thống không?',
    );

    if (isConfirmed) {
      console.log(`Đang tiến hành tiêu hủy giao dịch mang mã định danh: ${id}...`);

      this.transactionService.delete(id).subscribe({
        next: () => {
          // Cập nhật mảng Signal: Lọc bỏ giao dịch vừa xóa để UI tự động render lại
          this.transactions.update((currentList) => currentList.filter((tx) => tx.id !== id));
          console.log('Giao dịch đã được xóa bỏ hoàn toàn, thưa ngài.');
        },
        error: (err) => {
          console.error('Lỗi trong quá trình tiêu hủy:', err);
          window.alert(
            'Thưa ngài, hệ thống .NET không thể xóa giao dịch này. Vui lòng kiểm tra lại kết nối.',
          );
        },
      });
    }
  }
  private fetchCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories.set(data);
        console.log('Hệ thống đã nạp thành công danh mục gốc từ Backend, thưa ngài.');
      },
      error: (err) => console.error('Lỗi nạp danh mục:', err),
    });
  }
}
