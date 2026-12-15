import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  type OnDestroy,
  type OnInit,
  inject,
} from '@angular/core';
import type { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { type PresetLocation, type WeatherResponse } from '../models/weather.model';
import { WeatherService } from '../services/weather.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class HomePage implements OnInit, OnDestroy {
  private readonly weatherService = inject(WeatherService);
  private readonly cdr = inject(ChangeDetectorRef);
  private weatherSub?: Subscription;

  readonly presetLocations: PresetLocation[] = [
    { name: 'Cuenca', latitude: -2.9001, longitude: -79.0059 },
    { name: 'Quito', latitude: -0.1807, longitude: -78.4678 },
    { name: 'Guayaquil', latitude: -2.1894, longitude: -79.8891 },
  ];

  selectedLocationName = 'Cuenca';
  latitudeInput: number | null = -2.9001;
  longitudeInput: number | null = -79.0059;

  weatherData: WeatherResponse | null = null;
  loading = false;
  errorMsg: string | null = null;

  ngOnInit(): void {
    this.fetchWeather();
  }

  ngOnDestroy(): void {
    this.weatherSub?.unsubscribe();
  }

  selectPreset(loc: PresetLocation): void {
    this.selectedLocationName = loc.name;
    this.latitudeInput = loc.latitude;
    this.longitudeInput = loc.longitude;
    this.fetchWeather();
  }

  onManualSearch(): void {
    const lat = Number(this.latitudeInput);
    const lon = Number(this.longitudeInput);

    if (
      this.latitudeInput === null ||
      this.longitudeInput === null ||
      Number.isNaN(lat) ||
      Number.isNaN(lon)
    ) {
      this.errorMsg = 'Ingresa latitud y longitud válidas.';
      return;
    }

    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      this.errorMsg = 'La latitud debe estar entre -90 y 90 y la longitud entre -180 y 180.';
      return;
    }

    this.latitudeInput = lat;
    this.longitudeInput = lon;
    this.selectedLocationName = `${lat}, ${lon}`;
    this.fetchWeather();
  }

  fetchWeather(): void {
    if (this.latitudeInput === null || this.longitudeInput === null) {
      return;
    }

    this.weatherSub?.unsubscribe();
    this.loading = true;
    this.errorMsg = null;

    this.weatherSub = this.weatherService
      .getCurrentWeather(this.latitudeInput, this.longitudeInput)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (data) => {
          this.weatherData = data;
          this.cdr.detectChanges();
        },
        error: (err: Error) => {
          this.errorMsg = err.message || 'No se pudo obtener la telemetría.';
          this.cdr.detectChanges();
        },
      });
  }
}