import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { IPost } from '../../interfaces/IPost';

@Component({
  selector: 'app-post-detail',
  imports: [CardModule, RouterLink],
  templateUrl: './post-detail.component.html',
  styleUrl: './post-detail.component.scss',
})
export class PostDetailComponent {

  private readonly route: ActivatedRoute = inject(ActivatedRoute);

  readonly post: IPost = this.route.snapshot.data['post'];

}