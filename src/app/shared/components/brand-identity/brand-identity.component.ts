import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';

@Component({
  selector: 'app-brand-identity',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './brand-identity.component.html',
  styleUrl: './brand-identity.component.css',
})
export class BrandIdentityComponent implements AfterViewInit{
  @Input() name = 'ARGOMEZ';
  @Input() tag = 'Portfolio técnico personal';
  @Input() letter = 'A';
  @Input() fontSize  = '4.5rem';

  @ViewChild('brandName') brandName!: ElementRef<HTMLDivElement>;


  constructor(){

  }

  ngAfterViewInit(): void {
    this.brandName.nativeElement.style.fontSize = this.fontSize;

  }


}
