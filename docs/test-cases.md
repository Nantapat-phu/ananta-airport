# Test cases

Six cases for the three working features, each with a correct and a wrong input. "In this prototype" is what the version in this repository does.

| ID | Case | Input | In this prototype |
| --- | --- | --- | --- |
| TC_FLIGHT_SR_001 | Search with correct information | Origin, destination and dates | Lists the matching flights |
| TC_FLIGHT_SR_002 | Search with incorrect information | Times that do not exist, `28:00` and `-2:00` | Shows "Enter a valid date or time" and does not run the search |
| TC_FLIGHT_AF_001 | Add with correct information | A new flight number and all required fields | Saves the flight and shows a success message |
| TC_FLIGHT_AF_002 | Add with an invalid flight number | `OBCD` | Shows "Flight number must be like TG102" and does not save |
| TC_FLIGHT_UPD_001 | Update with correct information | An existing flight and a reason for the change | Saves the change and shows a success message |
| TC_FLIGHT_UPD_002 | Update with an invalid or unknown flight number | `$&6789` or `ZZ999` | Shows "Flight number must be like TG102" or "No flight found for ZZ999", and loads nothing |
