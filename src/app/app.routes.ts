import { Routes } from '@angular/router';

import { MainLayout } from '@core/layout/main-layout/main-layout';

export const routes: Routes = [
    {
        path: '',
        component: MainLayout,
        children: [
            {
                path: '',
                loadComponent: () =>
                    import(
                        '@features/movies/pages/movie-list-page/movie-list-page'
                    ).then((m) => m.MovieListPage),
            },
            {
                path: 'movies/create',
                loadComponent: () =>
                    import(
                        '@features/movies/pages/movie-create-page/movie-create-page'
                    ).then((m) => m.MovieCreatePage),
            },
            {
                path: 'movies/:movieId',
                loadComponent: () =>
                    import(
                        '@features/movies/pages/movie-detail-page/movie-detail-page'
                    ).then((m) => m.MovieDetailPage),
            },
            {
                path: 'sessions/:sessionId/tickets',
                loadComponent: () =>
                    import(
                        '@features/movie-sessions/pages/ticket-selection-page/ticket-selection-page'
                    ).then((m) => m.TicketSelectionPage),
            },
            {
                path: 'checkout/review/:sessionId',
                loadComponent: () =>
                    import(
                        '@features/checkout/pages/order-review-page/order-review-page'
                    ).then((m) => m.OrderReviewPage),
            },
            {
                path: 'checkout/review',
                loadComponent: () =>
                    import(
                        '@features/checkout/pages/order-review-page/order-review-page'
                    ).then((m) => m.OrderReviewPage),
            },
        ],
    },
    {
        path: '**',
        redirectTo: '',
    },
];
