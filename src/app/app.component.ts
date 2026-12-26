import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';
import { NavComponent } from './components/nav/nav.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, NavComponent],
  template: `
    <app-header />
    <app-nav />
    <div class="main">
      <router-outlet />
    </div>
    <div class="disc">
      Kundali Milan is computed using the traditional Vedic Ashta Koota Gun Milan system.<br>
      Planet positions by Astronomy Engine · Lahiri Ayanamsha · Places from <a href="https://www.geonames.org/" style="color:inherit" target="_blank" rel="noopener">GeoNames</a> (CC BY 4.0).<br>
      Consult a qualified Jyotishi for complete chart analysis and life decisions.
    </div>
  `
})
export class AppComponent {}
