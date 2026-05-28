// import { render, screen } from "@testing-library/react";
// import userEvent from "@testing-library/user-event";
// import Home from "../pages/Home";

// describe("Home Component", () => {
//   test("renders the left panel with title and description", () => {
//     screen.debug()
//     render(<Home />);

//     // Check if Arabic title is present
//     expect(screen.getByText("فرصة")).toBeInTheDocument();
//     expect(screen.getByText("Start Your Journey with Us")).toBeInTheDocument();
//     expect(
//       screen.getByText(
//         "Join the most dynamic community of volunteers and organizers working together to make a difference."
//       )
//     ).toBeInTheDocument();
//   });

//   test("renders images in the left panel", () => {
//     render(<Home />);
    
//     // Get all images
//     const images = screen.getAllByRole("img");
//     expect(images).toHaveLength(3);

//     // Check if images have src attribute
//     images.forEach((img) => {
//       expect(img).toHaveAttribute("src");
//     });
//   });

//   test("renders the right panel with title and description", () => {
//     render(<Home />);

//     expect(
//       screen.getByText("Join Us as a Volunteer or Organizer")
//     ).toBeInTheDocument();
//     expect(
//       screen.getByText(
//         "Select your role and sign up to make a meaningful impact in our community!"
//       )
//     ).toBeInTheDocument();
//   });

//   test("renders Organizer and Individual buttons", () => {
//     render(<Home />);

//     expect(screen.getByRole("button", { name: /Organizer/i })).toBeInTheDocument();
//     expect(screen.getByRole("button", { name: /Individual/i })).toBeInTheDocument();
//   });

//   test("Organizer button has correct styling", () => {
//     render(<Home />);
//     const organizerButton = screen.getByRole("button", { name: /Organizer/i });
//     expect(organizerButton).toHaveClass("border-indigo-700 text-indigo-700");
//   });

//   test("Individual button has correct styling", () => {
//     render(<Home />);
//     const individualButton = screen.getByRole("button", { name: /Individual/i });
//     expect(individualButton).toHaveClass("border-orange-500 text-orange-500");
//   });

//   test("renders the navigation button", () => {
//     render(<Home />);
    
//     // Check if the navigation button exists
//     expect(screen.getByRole("button", { name: /➝/i })).toBeInTheDocument();
//   });

//   test("buttons are clickable", async () => {
//     render(<Home />);
//     const user = userEvent.setup();

//     const organizerButton = screen.getByRole("button", { name: /Organizer/i });
//     await user.click(organizerButton);
//     expect(organizerButton).toBeEnabled();

//     const individualButton = screen.getByRole("button", { name: /Individual/i });
//     await user.click(individualButton);
//     expect(individualButton).toBeEnabled();
//   });
// });
