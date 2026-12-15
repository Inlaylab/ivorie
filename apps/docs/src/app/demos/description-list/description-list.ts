import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IV_DESCRIPTION_LIST_IMPORTS } from '@inlaylab/ivorie/description-list';

@Component({
  selector: 'demo-description-list',
  imports: [IV_DESCRIPTION_LIST_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dl ivDescriptionList class="w-full max-w-md">
      <div ivDescriptionItem><dt ivDescriptionTerm>Customer</dt><dd ivDescriptionDetails>Northwind Traders</dd></div>
      <div ivDescriptionItem><dt ivDescriptionTerm>Plan</dt><dd ivDescriptionDetails>Team, 12 seats</dd></div>
      <div ivDescriptionItem><dt ivDescriptionTerm>Renews</dt><dd ivDescriptionDetails>4 January 2027</dd></div>
      <div ivDescriptionItem><dt ivDescriptionTerm>Billing email</dt><dd ivDescriptionDetails>accounts&#64;northwind.example</dd></div>
    </dl>
  `,
})
export default class DescriptionListDemo {}
