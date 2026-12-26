import { Component, ElementRef, Input, ViewChild, forwardRef, signal } from '@angular/core';
import { NgFor } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import type { Place, PlaceMatch } from '../../data/places';

type Places = typeof import('../../data/places');
let nextId = 0;

/** Text box that suggests birth places. Its value is the chosen place, or null until the text matches one. */
@Component({
  selector: 'app-city-input',
  standalone: true,
  imports: [NgFor],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CityInputComponent), multi: true }],
  template: `
    <input #box type="text" autocomplete="off" [placeholder]="placeholder" [attr.list]="listId" [attr.aria-label]="label"
           (input)="typed()" (change)="chosen()" (blur)="onTouched()">
    <datalist [id]="listId">
      <option *ngFor="let p of suggestions()" [value]="p.name + ', ' + p.region" [label]="p.otherName || ''"></option>
    </datalist>
  `
})
export class CityInputComponent implements ControlValueAccessor {
  @Input() placeholder = '';
  @Input() label = 'City of Birth';
  @ViewChild('box', { static: true }) box!: ElementRef<HTMLInputElement>;

  readonly listId = `cities-${nextId++}`;
  suggestions = signal<PlaceMatch[]>([]);
  onTouched = () => {};
  private onChange = (_: Place | null) => {};
  private places?: Places;

  constructor() {
    // The list of places is large, so it loads after the page does.
    import('../../data/places').then((m) => {
      this.places = m;
      if (this.box.nativeElement.value) this.typed();
    });
  }

  typed() {
    const text = this.box.nativeElement.value;
    this.suggestions.set(this.places && text.trim() ? this.places.searchPlaces(text, 12) : []);
    this.onChange(this.places?.findPlace(text) ?? null);
  }

  /** Shows the full name of the place, so that people can see which one is used. */
  chosen() {
    const place = this.places?.findPlace(this.box.nativeElement.value);
    if (place) this.box.nativeElement.value = this.places!.placeLabel(place);
  }

  writeValue(place: Place | null) { this.box.nativeElement.value = place ? `${place.name}, ${place.region}` : ''; }
  registerOnChange(fn: (_: Place | null) => void) { this.onChange = fn; }
  registerOnTouched(fn: () => void) { this.onTouched = fn; }
}
