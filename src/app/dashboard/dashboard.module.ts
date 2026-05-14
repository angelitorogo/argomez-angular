import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardComponent } from './components/principal/dashboard/dashboard.component';

import { DashboardRoutingModule } from './dashboard-routing.module';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { HomeComponent } from './components/home/home.component';
import { NavbarComponent } from './components/principal/navbar/navbar.component';
import { FooterComponent } from './components/principal/footer/footer.component';
import { ProfileComponent } from './components/profile/profile.component';
import { MonitorComponent } from './components/herramientas/monitor/monitor.component';

import { BaseChartDirective } from 'ng2-charts';
import { RecaptchaModule, RecaptchaFormsModule } from 'ng-recaptcha';
import { FileSystemComponent } from './components/herramientas/file-system/file-system.component';
import { ModalComponent } from './components/modal/modal/modal.component';
import { ContactComponent } from './components/otros/contact/contact.component';
import { CookiesSettingsComponent } from './components/otros/cookies-settings/cookies-settings.component';
import { TermsPrivacyComponent } from './components/otros/terms-privacy/terms-privacy.component';
import { AboutComponent } from './components/about/about.component';
import { PortfolioComponent } from './components/portfolio/portfolio.component';
import { OwnToolsComponent } from './components/owntools/owntools.component';
import { ToolCamerasDetailComponent } from './components/herramientas/tool-cameras-detail/tool-cameras-detail.component';
import { ToolFilesystemDetailComponent } from './components/herramientas/tool-filesystem-detail/tool-filesystem-detail.component';
import { ToolMonitoringDetailComponent } from './components/herramientas/tool-monitoring-detail/tool-monitoring-detail.component';
import { SettingsComponent } from './components/settings/settings.component';
import { ActivityComponent } from './components/control/activity/activity.component';
import { TruncatePipe } from '../shared/pipes/truncate.pipe';
import { CustomSelectComponent } from '../shared/components/custom-select/custom-select.component';
import { BrandIdentityComponent } from '../shared/components/brand-identity/brand-identity.component';
import { ActivityMapComponent } from './components/control/activity-map/activity-map.component';
import { ControlCenterComponent } from './components/control/control-center/control-center.component';
import { GhostModeComponent } from './components/control/ghost-mode/ghost-mode.component';
import { CamerasComponent } from './components/herramientas/cameras-page/cameras-page.component';


@NgModule({
  declarations: [
    DashboardComponent,
    HomeComponent,
    NavbarComponent,
    FooterComponent,
    ProfileComponent,
    MonitorComponent,
    CamerasComponent,
    FileSystemComponent,
    ModalComponent,
    ContactComponent,
    TermsPrivacyComponent,
    CookiesSettingsComponent,
    AboutComponent,
    PortfolioComponent,
    OwnToolsComponent,
    ToolCamerasDetailComponent,
    ToolFilesystemDetailComponent,
    ToolMonitoringDetailComponent,
    SettingsComponent,
    ActivityComponent,
    TruncatePipe,
    CustomSelectComponent,
    ActivityMapComponent,
    ControlCenterComponent,
    GhostModeComponent,
  ],
  imports: [
    CommonModule,
    DashboardRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    BaseChartDirective,
    RecaptchaModule,
    RecaptchaFormsModule,
    BrandIdentityComponent
  ],
})
export class DashboardModule {}
