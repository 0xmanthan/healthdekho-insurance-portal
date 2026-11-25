import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { searchPolicies } from '../api/policies';
import { STAFF, renderPage, signInAs } from '../test/helpers';
import { SEARCH_COMBINATIONS_MESSAGE } from '../utils/searchCriteria';
import PolicySearchPage from './PolicySearchPage';

vi.mock('../api/policies', () => ({ searchPolicies: vi.fn() }));

const MEERA_POLICY = {
  policyNumber: 'HDP-2026-0003',
  customerName: 'Meera Iyer',
  dateOfBirth: '1985-09-22',
  policyName: 'HealthDekho Savings Plan',
  policyType: 'SAVINGS',
  startDate: '2026-06-15',
  maturityDate: '2036-06-14',
  premiumAmount: 7500,
  premiumFrequency: 'QUARTERLY',
  status: 'ACTIVE',
  remainingPremium: 292500,
};

const page = (content) => ({ content, page: 0, size: 10, totalElements: content.length, totalPages: content.length ? 1 : 0 });

describe('PolicySearchPage', () => {
  beforeEach(() => {
    signInAs(STAFF);
    renderPage(<PolicySearchPage />);
  });

  it('rejects a date of birth on its own without calling the API', async () => {
    fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '1985-09-22' } });
    await userEvent.setup().click(screen.getByRole('button', { name: 'Search' }));

    expect(screen.getByRole('alert')).toHaveTextContent(SEARCH_COMBINATIONS_MESSAGE);
    expect(searchPolicies).not.toHaveBeenCalled();
  });

  it('rejects a name with a date of birth', async () => {
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Customer name'), 'Meera');
    fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '1985-09-22' } });
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(screen.getByRole('alert')).toHaveTextContent(SEARCH_COMBINATIONS_MESSAGE);
    expect(searchPolicies).not.toHaveBeenCalled();
  });

  it('searches by name and links each result to its payments', async () => {
    searchPolicies.mockResolvedValue(page([MEERA_POLICY]));
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Customer name'), 'meera');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(searchPolicies).toHaveBeenCalledWith({ customerName: 'meera', page: 0, size: 10 });
    const link = await screen.findByRole('link', { name: 'HDP-2026-0003' });
    expect(link).toHaveAttribute('href', '/payments?policy=HDP-2026-0003');
    expect(screen.getByText('₹2,92,500.00')).toBeInTheDocument();
    expect(screen.getByText('1 policy found.')).toBeInTheDocument();
  });

  it('says so when nothing matches', async () => {
    searchPolicies.mockResolvedValue(page([]));
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Policy number'), 'HDP-2026-9999');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('No policies match these details.')).toBeInTheDocument();
  });
});
