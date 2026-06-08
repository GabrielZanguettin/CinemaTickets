import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from '@shared/components/toast/toast';
import { Footer } from '@core/layout/footer/footer';
import { Header } from '@core/layout/header/header';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, Header, Footer, Toast],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout {}
