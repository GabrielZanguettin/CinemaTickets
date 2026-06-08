import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PrimaryButton } from '@app/shared/components/primary-button/primary-button';

@Component({
  selector: 'app-header',
  imports: [RouterLink, PrimaryButton],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header { }
