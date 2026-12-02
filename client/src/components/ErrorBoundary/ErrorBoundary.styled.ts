import styled from "styled-components";
import ErrorBoundary from "./ErrorBoundary";
import { BREAKPOINTS } from "../../constants";

const StyledErrorBoundary = styled(ErrorBoundary)`
  min-width: var(--layout-min-width);
  padding: 50px 20px;
  background: #15151580;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.35s ease-in-out both;

  & {
    > h1 {
      max-width: 300px;
      font-weight: 700;
      font-size: 1.875rem;
      line-height: 1.3;
      letter-spacing: -0.02em;
      color: var(--text-color-dark);
      text-align: center;
    }

    > p {
      font-weight: 500;
      font-size: 1.125rem;
      line-height: 1.5;
      letter-spacing: -0.02em;
      color: var(--text-color-dark);
      text-align: center;
      margin: 60px 0 30px 0;
    }

    > button {
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 500;
      font-size: 0.875rem;
      line-height: 1.5;
      letter-spacing: -0.02em;
      color: var(--text-color-light);
      width: 100%;
      height: 50px;
      border-radius: 16px;
      border: 1px solid #f6f6f799;
      box-shadow: 0px 0px 18px 0px #16161680;
      background-color: #161616;
      transition: var(--transition);

      &:hover,
      &:focus-visible {
        border-color: #ffffff;
        box-shadow: 0px 6px 15px 0px #7b7ede;
        background-color: #7b7ede;
      }
    }
  }

  @media (min-width: ${BREAKPOINTS.tablet}) {
    & {
      > button {
        width: 320px;
        font-size: 1rem;
      }
    }
  }
`;

export default StyledErrorBoundary;
