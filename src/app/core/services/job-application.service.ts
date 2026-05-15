import { Injectable, signal, computed, effect } from '@angular/core';
import { getFirestore, collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { initializeApp, getApps } from 'firebase/app';
import { environment } from '../../../environments/environment';
import { JobApplication, ApplicationStatus } from '../models/job-application.model';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class JobApplicationService {
  private db;
  private state = signal<JobApplication[]>([]);
  applications = computed(() => this.state());
  
  private unsubscribe: (() => void) | null = null;

  constructor(private authService: AuthService) {
    const app = getApps().length === 0 ? initializeApp(environment.firebase) : getApps()[0];
    this.db = getFirestore(app);

    // Automatically load data when user logs in, and clear data when they log out
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.loadApplications(user.uid);
      } else {
        this.state.set([]);
        if (this.unsubscribe) {
          this.unsubscribe();
          this.unsubscribe = null;
        }
      }
    });
  }

  private loadApplications(userId: string) {
    const q = query(
      collection(this.db, 'applications'), 
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    this.unsubscribe = onSnapshot(q, (snapshot) => {
      const apps: JobApplication[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        apps.push({
          id: docSnap.id,
          ...data
        } as JobApplication);
      });
      this.state.set(apps);
    });
  }

  async addApplication(app: Omit<JobApplication, 'id' | 'createdAt'>) {
    const user = this.authService.currentUser();
    if (!user) return;

    const newApp = {
      ...app,
      userId: user.uid, // Tie application strictly to this user
      createdAt: Date.now()
    };
    
    await addDoc(collection(this.db, 'applications'), newApp);
  }

  async updateStatus(id: string, newStatus: ApplicationStatus) {
    const docRef = doc(this.db, 'applications', id);
    await updateDoc(docRef, { status: newStatus });
  }

  async deleteApplication(id: string) {
    const docRef = doc(this.db, 'applications', id);
    await deleteDoc(docRef);
  }
}
