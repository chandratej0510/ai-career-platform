import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  User, 
  onAuthStateChanged 
} from 'firebase/auth';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth: any;
  
  // Signal to hold the current user. Undefined means loading, null means unauthenticated.
  currentUser = signal<User | null | undefined>(undefined);

  constructor(private router: Router) {
    const app = initializeApp(environment.firebase);
    this.auth = getAuth(app);

    onAuthStateChanged(this.auth, (user) => {
      this.currentUser.set(user);
      if (user && this.router.url === '/login') {
        this.router.navigate(['/']);
      }
    });
  }

  async loginWithGoogle() {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(this.auth, provider);
      this.router.navigate(['/']);
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      throw error;
    }
  }

  async logout() {
    try {
      await signOut(this.auth);
      this.router.navigate(['/login']);
    } catch (error) {
      console.error('Logout Error:', error);
    }
  }
}
