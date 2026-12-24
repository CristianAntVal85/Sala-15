import { Component } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  imports: [IonContent, IonHeader, IonTitle, IonToolbar],
  selector: 'app-home',
  templateUrl: './home.page.html',
})
export class HomePage {}
