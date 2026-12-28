import { Component, ChangeDetectionStrategy } from '@angular/core';
@Component({
  selector: '[studioArt]',
  templateUrl: './art/studio.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudioArt {}
@Component({
  selector: '[lakeArt]',
  templateUrl: './art/lake.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LakeArt {}
@Component({
  selector: '[fissureArt]',
  templateUrl: './art/fissure.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FissureArt {}

@Component({
  selector: '[exitArt]',
  templateUrl: './art/exit.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExitArt {}
