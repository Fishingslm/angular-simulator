import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Data, RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { map, Observable } from 'rxjs';
import { IPost } from '../../interfaces/IPost';

@Component({
  selector: 'app-post-detail',
  imports: [AsyncPipe, CardModule, RouterLink],
  templateUrl: './post-detail.component.html',
  styleUrl: './post-detail.component.scss',
})
export class PostDetailComponent {

  private readonly route: ActivatedRoute = inject(ActivatedRoute);

  readonly post$: Observable<IPost | null> = this.route.data.pipe(
    map((data: Data): IPost | null => data['post']),
  );

}