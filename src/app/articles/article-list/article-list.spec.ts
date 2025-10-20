import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AricleList } from './article-list';

describe('AricleList', () => {
  let component: AricleList;
  let fixture: ComponentFixture<AricleList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AricleList],
    }).compileComponents();

    fixture = TestBed.createComponent(AricleList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
