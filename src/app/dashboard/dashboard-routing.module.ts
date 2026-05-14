import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './components/principal/dashboard/dashboard.component';
import { HomeComponent } from './components/home/home.component';
import { AuthGuard } from '../auth/guards/auth.guard';
import { ProfileComponent } from './components/profile/profile.component';
import { MonitorComponent } from './components/herramientas/monitor/monitor.component';
import { CamerasComponent } from './components/herramientas/cameras-page/cameras-page.component';
import { FileSystemComponent } from './components/herramientas/file-system/file-system.component';
import { ContactComponent } from './components/otros/contact/contact.component';
import { AboutComponent } from './components/about/about.component';
import { PortfolioComponent } from './components/portfolio/portfolio.component';
import { OwnToolsComponent } from './components/owntools/owntools.component';
import { ToolCamerasDetailComponent } from './components/herramientas/tool-cameras-detail/tool-cameras-detail.component';
import { ToolFilesystemDetailComponent } from './components/herramientas/tool-filesystem-detail/tool-filesystem-detail.component';
import { ToolMonitoringDetailComponent } from './components/herramientas/tool-monitoring-detail/tool-monitoring-detail.component';
import { CookiesSettingsComponent } from './components/otros/cookies-settings/cookies-settings.component';
import { TermsPrivacyComponent } from './components/otros/terms-privacy/terms-privacy.component';
import { SettingsComponent } from './components/settings/settings.component';
import { ActivityComponent } from './components/control/activity/activity.component';
import { ActivityMapComponent } from './components/control/activity-map/activity-map.component';
import { ControlCenterComponent } from './components/control/control-center/control-center.component';
import { GhostModeComponent } from './components/control/ghost-mode/ghost-mode.component';
import { RoleGuard } from '../auth/guards/role.guard';




const routes: Routes = [

  {
    path: '',
    component: DashboardComponent,
    children: [
      {
        path: 'home',
        component: HomeComponent,
      },
      {
        path: 'profile',
        canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['ADMIN', 'USERPRO', 'USER'] },  //podria quitarse perfectamente junto a RoleGuard
        component: ProfileComponent,
      },
      {
        path: 'profile/:id',
        canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['ADMIN', 'USERPRO', 'USER'] }, //podria quitarse perfectamente junto a RoleGuard
        component: ProfileComponent,
      },
      {
        path: 'monitor',
        canActivate: [AuthGuard],
        component: MonitorComponent,
      },
      {
        path: 'cameras',
        canActivate: [AuthGuard],
        component: CamerasComponent,
      },
      {
        path: 'file-system',
        canActivate: [AuthGuard],
        component: FileSystemComponent,
      },
      {
        path: 'contact',
        component: ContactComponent,
      },
      {
        path: 'about',
        component: AboutComponent,
      },
      {
        path: 'portfolio',
        component: PortfolioComponent,
      },
      {
        path: 'herramientas',
        component: OwnToolsComponent,
      },
      {
        path: 'herramientas/camaras',
        component: ToolCamerasDetailComponent,
      },
      {
        path: 'herramientas/filesystem',
        component: ToolFilesystemDetailComponent,
      },
      {
        path: 'herramientas/monitorizacion',
        component: ToolMonitoringDetailComponent,
      },
      {
        path: 'terms-privacy',
        component: TermsPrivacyComponent
      },
      {
        path: 'info-cookies',
        component: CookiesSettingsComponent
      },
      {
        path: 'settings',
        canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['ADMIN', 'USERPRO', 'USER'] }, //podria quitarse perfectamente junto a RoleGuard
        component: SettingsComponent
      },
      {
        path: 'activity',
        canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['ADMIN', 'USERPRO', 'USER'] }, //podria quitarse perfectamente junto a RoleGuard
        component: ActivityComponent,
      },
      {
        path: 'activity-map',
        canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['ADMIN'] },
        component: ActivityMapComponent,
      },
      {
        path: 'control-center',
        canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['ADMIN'] },
        component: ControlCenterComponent,
      },
      {
        path: 'ghost-mode',
        canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['ADMIN'] },
        component: GhostModeComponent,
      },
      /*
      {
        path: 'tracks/record',
        canActivate: [AuthGuard],
        component: TrackRecorderComponent,
      },
      */
      /*
      {
        path: 'home2',
        canActivate: [AuthGuard], // Protege la ruta con el AuthGuard
      },
      */
      {
        path: '**',
        redirectTo: 'home',
        pathMatch: 'full'
      }
    ]
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DashboardRoutingModule { }
